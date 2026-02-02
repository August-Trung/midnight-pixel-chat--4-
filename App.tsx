import React, { useState, useEffect, useCallback } from "react";
import { AppState, Gender, Mood, Avatar } from "./types";
import { p2p } from "./services/p2pService";
import { sound } from "./services/soundService";
import Lobby from "./components/Lobby";
import ChatRoom from "./components/ChatRoom";

const Chain: React.FC<{ length: number }> = ({ length }) => (
	<div className="flex flex-col items-center">
		{[...Array(length)].map((_, i) => (
			<div key={i} className="chain-link" />
		))}
	</div>
);

const App: React.FC = () => {
	const [appState, setAppState] = useState<AppState>(AppState.CLOSED);
	const [onlineCount, setOnlineCount] = useState(0);
	const [isTimeChecked, setIsTimeChecked] = useState(false);
	const [vibeMode, setVibeMode] = useState<"off" | "rain" | "lofi">("off");
	const [matchingParams, setMatchingParams] = useState<any>(null);
	const [strangerAvatar, setStrangerAvatar] = useState<Avatar>("human");
	const [countdown, setCountdown] = useState("");

	const checkOpeningHours = useCallback(() => {
		const now = new Date();
		const hour = now.getHours();
		// Logic: Mở từ 22h đêm đến 2h sáng.
		const isOpen = hour >= 22 || hour < 2;
		// const isOpen = true; // Tạm thời luôn mở cho việc phát triển và thử nghiệm

		if (isOpen) {
			if (appState === AppState.CLOSED) setAppState(AppState.LOBBY);
		} else {
			setAppState(AppState.CLOSED);
			const target = new Date();
			if (hour < 2) {
				target.setHours(22, 0, 0, 0);
			} else {
				target.setHours(22, 0, 0, 0);
			}
			const diff = target.getTime() - now.getTime();
			const h = Math.floor(diff / (1000 * 60 * 60));
			const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
			const s = Math.floor((diff % (1000 * 60)) / 1000);
			setCountdown(
				`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`,
			);
		}
		setIsTimeChecked(true);
	}, [appState]);

	useEffect(() => {
		checkOpeningHours();
		const timer = setInterval(checkOpeningHours, 1000);
		p2p.onConnected = (avatar) => {
			setStrangerAvatar(avatar);
			setAppState(AppState.CHATTING);
		};
		p2p.onOnlineCountUpdate = (count) => setOnlineCount(count);
		return () => clearInterval(timer);
	}, [checkOpeningHours]);

	const toggleVibeCycle = () => {
		sound.playClick();
		const next =
			vibeMode === "off" ? "rain" : vibeMode === "rain" ? "lofi" : "off";
		setVibeMode(next);
		sound.toggleAtmosphere(next);
	};

	const startMatching = (
		mine: Gender,
		pref: Gender,
		m: Mood,
		pm: Mood,
		av: Avatar,
		al: string,
	) => {
		sound.playClick();
		setMatchingParams({ mine, pref, m, pm, av, al });
		setAppState(AppState.MATCHING);
		p2p.startMatching(mine, pref, m, pm, av, al);
	};

	if (!isTimeChecked) return null;

	return (
		<div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[#020205]">
			{/* Background elements */}
			<div className="absolute inset-0 pointer-events-none bg-night-city">
				<div className="absolute top-[12%] left-[18%] moon scale-75 md:scale-90 opacity-40"></div>
				<div
					className="cloud w-screen h-40 top-1/4"
					style={{ "--dur": "80s" } as any}></div>
				<div
					className="cloud w-96 h-32 top-1/3"
					style={{ "--dur": "55s", left: "10%" } as any}></div>
				<div
					className="cloud w-screen h-40 bottom-1/4"
					style={{ "--dur": "120s", right: "0" } as any}></div>
				<div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-[#020205] to-transparent z-10 opacity-80"></div>
			</div>

			<div className="fixed top-4 left-4 flex flex-col md:flex-row gap-4 z-50">
				<div className="bg-slate-900/80 px-4 py-1 pixel-border text-sm flex items-center gap-2">
					<div className="w-2 h-2 bg-green-500 animate-pulse"></div>
					ONLINE:{" "}
					<span className="text-green-400">{onlineCount}</span>
				</div>
				<button
					onClick={toggleVibeCycle}
					className={`px-4 py-1 pixel-border text-sm transition-all ${vibeMode !== "off" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400"}`}>
					{vibeMode === "lofi"
						? "📻 LO-FI"
						: vibeMode === "rain"
							? "🌧️ RAIN"
							: "🔇 OFF"}
				</button>
			</div>

			{appState === AppState.LOBBY && <Lobby onStart={startMatching} />}

			{appState === AppState.CHATTING && (
				<ChatRoom
					myAvatar={matchingParams?.av || "human"}
					strangerAvatar={strangerAvatar}
					myAlias={matchingParams?.al || "Neon Rider"}
					myMood={matchingParams?.m || "chill"}
					vibeMode={vibeMode}
					onExit={() => {
						p2p.disconnect();
						setAppState(AppState.LOBBY);
					}}
					onNext={() => {
						p2p.disconnect();
						setAppState(AppState.MATCHING);
						p2p.startMatching(
							matchingParams.mine,
							matchingParams.pref,
							matchingParams.m,
							matchingParams.pm,
							matchingParams.av,
							matchingParams.al,
						);
					}}
				/>
			)}

			{appState === AppState.MATCHING && (
				<div className="flex flex-col items-center z-20">
					<div className="w-16 h-16 bg-indigo-500 mb-6 pixel-border-primary animate-bounce"></div>
					<p className="text-xl text-indigo-400 mb-6 animate-pulse uppercase">
						Đang quét tần số...
					</p>
					<button
						onClick={() => {
							p2p.stopMatching();
							setAppState(AppState.LOBBY);
						}}
						className="text-base text-rose-500 hover:underline uppercase">
						[ HỦY ]
					</button>
				</div>
			)}

			{appState === AppState.CLOSED && (
				<div className="flex flex-col items-center max-w-lg w-full z-20 mt-[10vh]">
					{/* Swinging Board Section */}
					<div className="relative mb-12 flex flex-col items-center swinging-board">
						{/* Chains extending to the top of the viewport */}
						<div className="flex gap-24 absolute -top-[100vh]">
							<Chain length={100} />
							<Chain length={100} />
						</div>
						<div className="bg-[#050510] px-12 py-6 pixel-border border-indigo-900 shadow-[0_0_40px_rgba(79,70,229,0.3)]">
							<h1 className="text-7xl md:text-9xl tracking-tighter uppercase font-bold flicker-text">
								CLOSED
							</h1>
						</div>
					</div>

					<div className="bg-black/40 p-10 pixel-border w-full text-center backdrop-blur-md">
						<div className="mb-4 flex justify-center opacity-60">
							<div className="bg-slate-900/40 px-3 py-1 pixel-border border-slate-800 text-sm flex items-center gap-2">
								<div className="w-1.5 h-1.5 bg-green-500/50"></div>
								ONLINE: {onlineCount}
							</div>
						</div>
						<p className="text-indigo-500/60 mb-6 text-sm uppercase tracking-[0.6em] animate-pulse">
							Availabel from 10:00 PM to 2:00 AM
						</p>
						<div className="text-5xl text-slate-300 font-mono tracking-[0.2em] bg-black/50 px-8 py-5 pixel-border border-slate-800">
							{countdown}
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default App;
