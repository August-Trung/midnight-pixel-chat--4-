
import Peer, { DataConnection } from 'peerjs';
import mqtt from 'mqtt';
import { Gender, Mood, Avatar, PropType } from '../types';

const MQTT_BROKER = 'wss://test.mosquitto.org:8081';
const APP_PREFIX = 'midnight-pixel-chat-v5';

export class P2PManager {
  private peer: Peer | null = null;
  private mqttClient: any = null;
  private connection: DataConnection | null = null;
  private peerId: string = '';
  private onlinePeers = new Set<string>();
  
  public onMessage: (msg: any) => void = () => {};
  public onTyping: (isTyping: boolean) => void = () => {};
  public onConnected: (strangerAvatar: Avatar, alias: string) => void = () => {};
  public onDisconnected: () => void = () => {};
  public onOnlineCountUpdate: (count: number) => void = () => {};
  public onVibeSync: (vibe: string) => void = () => {};

  private myAvatar: Avatar = 'human';
  private myAlias: string = '';

  constructor() {
    this.peerId = `${APP_PREFIX}-${Math.random().toString(36).substr(2, 9)}`;
    this.initPresence();
  }

  private ensurePeer() {
    if (this.peer && !this.peer.destroyed && !this.peer.disconnected) return this.peer;
    this.peer = new Peer(this.peerId, {
      debug: 1,
      config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }
    });
    this.peer.on('connection', (conn) => {
      if (this.connection) { conn.close(); return; }
      this.setupConnection(conn);
    });
    return this.peer;
  }

  private initPresence() {
    const presenceMqtt = mqtt.connect(MQTT_BROKER);
    const topic = `${APP_PREFIX}/presence/all`;
    presenceMqtt.on('connect', () => {
      presenceMqtt.subscribe(topic);
      setInterval(() => {
        if (presenceMqtt.connected) presenceMqtt.publish(topic, this.peerId);
      }, 5000);
    });
    presenceMqtt.on('message', (t, msg) => {
      const id = msg.toString();
      this.onlinePeers.add(id);
      setTimeout(() => this.onlinePeers.delete(id), 15000);
      this.onOnlineCountUpdate(this.onlinePeers.size);
    });
  }

  private setupConnection(conn: DataConnection) {
    this.connection = conn;
    conn.on('open', () => {
      this.stopMatching();
      conn.send({ type: 'handshake', avatar: this.myAvatar, alias: this.myAlias });
    });
    conn.on('data', (data: any) => {
      if (!data) return;
      if (data.type === 'handshake') this.onConnected(data.avatar, data.alias);
      if (data.type === 'vibe_sync') this.onVibeSync(data.vibe);
      this.onMessage(data);
    });
    const cleanup = () => { if (this.connection === conn) { this.connection = null; this.onDisconnected(); } };
    conn.on('close', cleanup);
    conn.on('error', cleanup);
  }

  public startMatching(myGender: Gender, prefGender: Gender, myMood: Mood, prefMood: Mood, myAvatar: Avatar, myAlias: string) {
    this.myAvatar = myAvatar;
    this.myAlias = myAlias;
    this.ensurePeer();
    this.stopMatching();
    const client = mqtt.connect(MQTT_BROKER);
    this.mqttClient = client;
    const signalTopic = `${APP_PREFIX}/signals/broadcast`;
    client.on('connect', () => {
      client.subscribe(signalTopic);
      const interval = setInterval(() => {
        if (this.connection || this.mqttClient !== client) { clearInterval(interval); return; }
        client.publish(signalTopic, JSON.stringify({
          id: this.peerId, g: myGender, pg: prefGender, m: myMood, pm: prefMood, av: myAvatar, al: myAlias
        }));
      }, 2500);
    });
    client.on('message', (t, message) => {
      if (this.mqttClient !== client || this.connection) return;
      try {
        const other = JSON.parse(message.toString());
        if (other.id === this.peerId) return;
        const genderMatch = (prefGender === 'other' || prefGender === other.g);
        const theyMatchMe = (other.pg === 'other' || other.pg === myGender);
        if (genderMatch && theyMatchMe && myMood === other.m) {
          if (this.peerId > other.id) this.setupConnection(this.ensurePeer().connect(other.id));
        }
      } catch (e) {}
    });
  }

  public stopMatching() {
    if (this.mqttClient) { this.mqttClient.end(); this.mqttClient = null; }
  }

  public sendMessage(text: string) { this.connection?.send({ type: 'chat', content: text }); }
  public sendProp(prop: PropType) { this.connection?.send({ type: 'prop', prop }); }
  public sendVibeSync(vibe: 'lofi' | 'off') { this.connection?.send({ type: 'vibe_sync', vibe }); }
  public sendImage(base64: string) { this.connection?.send({ type: 'image', content: base64 }); }
  public sendTyping(isTyping: boolean) { this.connection?.send({ type: 'typing', isTyping }); }
  public sendNudge() { this.connection?.send({ type: 'nudge' }); }
  public disconnect() { if (this.connection) { this.connection.close(); this.connection = null; } this.stopMatching(); }
}

export const p2p = new P2PManager();
