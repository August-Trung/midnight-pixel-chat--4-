import React, { useState, useEffect, useRef } from "react";
import {
	Avatar,
	Message,
	AVATAR_ICONS,
	Mood,
	PropType,
	MOOD_DATA,
} from "../types";
import { p2p } from "../services/p2pService";
import { sound } from "../services/soundService";
import PixelButton from "./PixelButton";

interface ChatRoomProps {
	myAvatar: Avatar;
	strangerAvatar: Avatar;
	myAlias: string;
	myMood: Mood;
	onExit: () => void;
	onNext: () => void;
	vibeMode: string;
}

const ChatRoom: React.FC<ChatRoomProps> = ({
	myAvatar,
	strangerAvatar,
	myAlias,
	myMood,
	onExit,
	onNext,
	vibeMode,
}) => {
	const [messages, setMessages] = useState<Message[]>([]);
	const [inputValue, setInputValue] = useState("");
	const [isStrangerTyping, setIsStrangerTyping] = useState(false);
	const [isNudging, setIsNudging] = useState(false);
	const [isSteaming, setIsSteaming] = useState(false);
	const [isSmoking, setIsSmoking] = useState(false);
	const [strangerAlias, setStrangerAlias] = useState("Người Lạ");
	const [isSyncing, setIsSyncing] = useState(false);

	const messagesEndRef = useRef<HTMLDivElement>(null);
	const chatRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		p2p.onMessage = (data: any) => {
			if (data.type === "handshake") {
				setStrangerAlias(data.alias);
			} else if (data.type === "chat") {
				sound.playMessage();
				setMessages((prev) => [
					...prev,
					{
						id: Date.now().toString(),
						sender: "stranger",
						senderAlias: data.alias,
						text: data.content,
						timestamp: Date.now(),
					},
				]);
			} else if (data.type === "nudge") {
				triggerProp("clink");
			} else if (data.type === "prop") {
				triggerProp(data.prop);
			} else if (data.type === "typing") {
				setIsStrangerTyping(!!data.isTyping);
			}
		};

		p2p.onVibeSync = (v) => setIsSyncing(v === "lofi");
		p2p.onDisconnected = () =>
			setMessages((prev) => [
				...prev,
				{
					id: "d",
					sender: "system",
					text: "--- NGƯỜI LẠ ĐÃ RỜI PHÒNG ---",
					timestamp: Date.now(),
				},
			]);

		p2p.sendVibeSync(vibeMode === "lofi" ? "lofi" : "off");

		return () => {
			p2p.onMessage = () => {};
		};
	}, [vibeMode]);

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, isStrangerTyping]);

	const triggerProp = (type: PropType) => {
		sound.playMessage();
		if (type === "clink") {
			setIsNudging(true);
			setTimeout(() => setIsNudging(false), 500);
		}
		if (type === "coffee") {
			setIsSteaming(true);
			setTimeout(() => setIsSteaming(false), 3000);
		}
		if (type === "smoke") {
			setIsSmoking(true);
			setTimeout(() => setIsSmoking(false), 4000);
		}
		setMessages((prev) => [
			...prev,
			{
				id: Date.now().toString(),
				sender: "system",
				text: `--- ĐÃ SỬ DỤNG ${type.toUpperCase()} ---`,
				timestamp: Date.now(),
			},
		]);
	};

	const handleSendProp = (type: PropType) => {
		sound.playClick();
		p2p.sendProp(type);
		triggerProp(type);
	};

	const handleSendMessage = (e?: React.FormEvent) => {
		e?.preventDefault();
		if (!inputValue.trim()) return;
		p2p.sendMessage(inputValue);
		setMessages((prev) => [
			...prev,
			{
				id: Date.now().toString(),
				sender: "me",
				text: inputValue,
				timestamp: Date.now(),
			},
		]);
		setInputValue("");
		p2p.sendTyping(false);
	};

	const downloadPolaroid = () => {
		const text = messages
			.map(
				(m) =>
					`${m.sender === "me" ? "BẠN" : m.senderAlias || "LẠ"}: ${m.text}`,
			)
			.join("\n");
		const blob = new Blob(
			[
				`*** MIDNIGHT POLAROID - ${new Date().toLocaleString()} ***\n\n${text}`,
			],
			{ type: "text/plain" },
		);
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `midnight-memory-${Date.now()}.txt`;
		a.click();
	};

	return (
		<div
			ref={chatRef}
			className={`w-full max-w-2xl h-[85vh] flex flex-col bg-slate-900 pixel-border relative overflow-hidden ${isNudging ? "animate-shake" : ""} ${isSyncing && vibeMode === "lofi" ? "animate-pulse-slow" : ""}`}>
			<style>{`
        @keyframes shake { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(4px, 4px); } 50% { transform: translate(-4px, -4px); } }
        @keyframes pulse-slow { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.005); } }
        @keyframes steam-rise { 0% { opacity: 0; transform: translateY(20px); } 50% { opacity: 0.3; } 100% { opacity: 0; transform: translateY(-100px); } }
        .steam-effect { position: absolute; inset: 0; background: rgba(255,255,255,0.1); backdrop-filter: blur(8px); z-index: 40; pointer-events: none; animation: steam-rise 3s infinite; }
        .smoke-effect { position: absolute; inset: 0; background: rgba(50,50,70,0.2); backdrop-filter: grayscale(0.5); z-index: 40; pointer-events: none; }
      `}</style>

			{isSteaming && <div className="steam-effect" />}
			{isSmoking && <div className="smoke-effect" />}

			<div className="p-4 border-b-4 border-slate-800 flex justify-between items-center bg-slate-950 z-50">
				<div className="flex items-center gap-3">
					<div
						className={`text-3xl bg-slate-800 p-1 pixel-border ${isSyncing ? "animate-bounce" : ""}`}>
						{AVATAR_ICONS[strangerAvatar]}
					</div>
					<div className="flex flex-col">
						<span className="text-lg text-white leading-none uppercase">
							{strangerAlias}
						</span>
						<span className="text-sm text-indigo-500 animate-pulse uppercase tracking-widest">
							CONNECTED 1-1
						</span>
					</div>
				</div>
				<div className="flex gap-2">
					<button
						onClick={downloadPolaroid}
						className="px-3 py-1 bg-slate-800 pixel-border text-sm hover:bg-slate-700">
						LƯU KỶ NIỆM
					</button>
					<PixelButton
						variant="primary"
						className="py-1 px-3 text-base"
						onClick={onNext}>
						TIẾP
					</PixelButton>
					<PixelButton
						variant="danger"
						className="py-1 px-3 text-base"
						onClick={onExit}>
						THOÁT
					</PixelButton>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0a0a14] scroll-smooth relative">
				<div className="flex flex-col items-center py-6 opacity-40">
					<div className="text-4xl mb-2">✦</div>
					<p className="text-sm uppercase tracking-[0.5em] text-indigo-400">
						Cuộc trò chuyện sẽ biến mất vào bình minh
					</p>
				</div>

				{messages.map((msg) => (
					<div
						key={msg.id}
						className={`flex flex-col ${msg.sender === "me" ? "items-end" : "items-start"}`}>
						<div
							className={`max-w-[85%] p-3 text-lg pixel-border ${
								msg.sender === "system"
									? "bg-slate-900 border-slate-800 text-slate-500 text-sm"
									: msg.sender === "me"
										? "bg-indigo-950 border-indigo-800"
										: "bg-slate-800 border-slate-700"
							}`}>
							{msg.text}
						</div>
						{msg.sender !== "system" && (
							<span className="text-xs text-slate-600 uppercase mt-1 px-1">
								{msg.sender === "me"
									? myAlias
									: msg.senderAlias || "Người Lạ"}
							</span>
						)}
					</div>
				))}
				{isStrangerTyping && (
					<div className="text-sm text-slate-600 animate-pulse uppercase">
						... Đang nhập
					</div>
				)}
				<div ref={messagesEndRef} />
			</div>

			{/* Social Props Bar */}
			<div className="px-4 py-2 bg-slate-900 border-t-2 border-slate-800 flex gap-4 justify-center">
				<button
					onClick={() => handleSendProp("coffee")}
					className="text-xl grayscale hover:grayscale-0 transition-all"
					title="Mời Cà Phê">
					☕
				</button>
				<button
					onClick={() => handleSendProp("smoke")}
					className="text-xl grayscale hover:grayscale-0 transition-all"
					title="Châm Thuốc">
					🚬
				</button>
				<button
					onClick={() => handleSendProp("clink")}
					className="text-xl grayscale hover:grayscale-0 transition-all"
					title="Cụng Ly">
					🍻
				</button>
			</div>

			<form
				onSubmit={handleSendMessage}
				className="p-4 bg-slate-950 border-t-4 border-slate-800 flex gap-2 z-50">
				<input
					type="text"
					value={inputValue}
					onChange={(e) => {
						setInputValue(e.target.value);
						p2p.sendTyping(true);
					}}
					placeholder="TÂM SỰ ĐÊM MUỘN..."
					className="flex-1 bg-slate-900 border-4 border-slate-800 p-2 px-4 text-lg focus:outline-none focus:border-indigo-500 text-white"
				/>
				<PixelButton type="submit">GỬI</PixelButton>
			</form>
		</div>
	);
};

export default ChatRoom;
