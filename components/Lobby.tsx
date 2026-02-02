import React, { useState, useEffect } from "react";
import {
	Gender,
	Mood,
	Avatar,
	MOOD_DATA,
	AVATAR_ICONS,
	ALIASES,
} from "../types";
import { sound } from "../services/soundService";
import PixelButton from "./PixelButton";

interface LobbyProps {
	onStart: (
		mine: Gender,
		pref: Gender,
		myMood: Mood,
		prefMood: Mood,
		avatar: Avatar,
		alias: string,
	) => void;
}

const STORAGE_KEYS = {
	MY_GENDER: "m_gender",
	PREF_GENDER: "p_gender",
	MY_MOOD: "m_mood",
	MY_AVATAR: "m_avatar",
	TIME_CAPSULE: "m_capsules",
};

const Lobby: React.FC<LobbyProps> = ({ onStart }) => {
	const [myGender, setMyGender] = useState<Gender>(
		() =>
			(localStorage.getItem(STORAGE_KEYS.MY_GENDER) as Gender) || "other",
	);
	const [prefGender, setPrefGender] = useState<Gender>(
		() =>
			(localStorage.getItem(STORAGE_KEYS.PREF_GENDER) as Gender) ||
			"other",
	);
	const [myMood, setMyMood] = useState<Mood>(
		() => (localStorage.getItem(STORAGE_KEYS.MY_MOOD) as Mood) || "chill",
	);
	const [myAvatar, setMyAvatar] = useState<Avatar>(
		() =>
			(localStorage.getItem(STORAGE_KEYS.MY_AVATAR) as Avatar) || "human",
	);
	const [myAlias, setMyAlias] = useState("");

	const [capsules, setCapsules] = useState<string[]>([]);
	const [newCapsule, setNewCapsule] = useState("");
	const [showCapsuleInput, setShowCapsuleInput] = useState(false);

	useEffect(() => {
		setMyAlias(ALIASES[Math.floor(Math.random() * ALIASES.length)]);
		localStorage.setItem(STORAGE_KEYS.MY_GENDER, myGender);
		localStorage.setItem(STORAGE_KEYS.PREF_GENDER, prefGender);
		localStorage.setItem(STORAGE_KEYS.MY_MOOD, myMood);
		localStorage.setItem(STORAGE_KEYS.MY_AVATAR, myAvatar);

		const saved = JSON.parse(
			localStorage.getItem(STORAGE_KEYS.TIME_CAPSULE) || "[]",
		);
		setCapsules(saved);
	}, [myGender, prefGender, myMood, myAvatar]);

	const saveCapsule = () => {
		if (!newCapsule.trim()) return;
		const updated = [newCapsule, ...capsules].slice(0, 15);
		localStorage.setItem(
			STORAGE_KEYS.TIME_CAPSULE,
			JSON.stringify(updated),
		);
		setCapsules(updated);
		setNewCapsule("");
		setShowCapsuleInput(false);
		sound.playClick();
	};

	return (
		<div className="w-full max-w-xl flex flex-col gap-4">
			{/* Marquee Capsules - Improved visibility */}
			<div className="bg-slate-950 border-4 border-slate-800 py-3 overflow-hidden relative">
				<div className="flex w-max animate-marquee gap-16 text-indigo-400 text-sm tracking-widest italic uppercase">
					{capsules.map((c, i) => (
						<span key={i} className="flex-shrink-0">
							✦ GỬI TỪ QUÁ KHỨ: "{c}"
						</span>
					))}
					{capsules.map((c, i) => (
						<span key={`dup-${i}`} className="flex-shrink-0">
							✦ GỬI TỪ QUÁ KHỨ: "{c}"
						</span>
					))}
				</div>
			</div>

			<div className="bg-slate-900 p-6 pixel-border relative">
				<div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 px-4 py-1 text-sm text-white pixel-border-primary uppercase">
					{myAlias}
				</div>

				<div className="space-y-6">
					<section className="text-center">
						<p className="text-sm mb-2 text-slate-500 uppercase tracking-widest">
							CHỌN HÌNH ĐẠI DIỆN
						</p>
						<div className="flex justify-center gap-3">
							{(
								["cat", "robot", "ghost", "alien"] as Avatar[]
							).map((av) => (
								<button
									key={av}
									onClick={() => {
										sound.playClick();
										setMyAvatar(av);
									}}
									className={`w-12 h-12 text-2xl flex items-center justify-center pixel-border transition-all ${myAvatar === av ? "bg-indigo-600 scale-110" : "bg-slate-800 border-slate-700"}`}>
									{AVATAR_ICONS[av]}
								</button>
							))}
						</div>
					</section>

					<div className="grid grid-cols-2 gap-4">
						<section>
							<p className="text-sm mb-2 text-slate-500 uppercase">
								GIỚI TÍNH
							</p>
							<div className="flex flex-col gap-1">
								{["male", "female", "other"].map((g) => (
									<button
										key={g}
										onClick={() => setMyGender(g as Gender)}
										className={`py-1 text-sm pixel-border ${myGender === g ? "bg-indigo-600" : "bg-slate-800 border-slate-700"}`}>
										{g === "male"
											? "NAM"
											: g === "female"
												? "NỮ"
												: "KHÁC"}
									</button>
								))}
							</div>
						</section>
						<section>
							<p className="text-sm mb-2 text-slate-500 uppercase">
								TÌM KIẾM
							</p>
							<div className="flex flex-col gap-1">
								{["male", "female", "other"].map((g) => (
									<button
										key={g}
										onClick={() =>
											setPrefGender(g as Gender)
										}
										className={`py-1 text-sm pixel-border ${prefGender === g ? "bg-purple-600" : "bg-slate-800 border-slate-700"}`}>
										{g === "male"
											? "NAM"
											: g === "female"
												? "NỮ"
												: "BẤT KỲ"}
									</button>
								))}
							</div>
						</section>
					</div>

					<section>
						<p className="text-sm mb-2 text-slate-500 text-center uppercase">
							TÂM TRẠNG ĐÊM NAY
						</p>
						<div className="grid grid-cols-4 gap-2">
							{Object.keys(MOOD_DATA).map((m) => (
								<button
									key={m}
									onClick={() => setMyMood(m as Mood)}
									className={`py-2 flex flex-col items-center pixel-border ${myMood === m ? "bg-indigo-600" : "bg-slate-800 border-slate-700"}`}>
									<span className="text-xl">
										{MOOD_DATA[m as Mood].icon}
									</span>
									<span className="text-xs mt-1">
										{MOOD_DATA[m as Mood].label}
									</span>
								</button>
							))}
						</div>
					</section>

					<div className="pt-2">
						<PixelButton
							className="w-full py-4 text-2xl"
							onClick={() =>
								onStart(
									myGender,
									prefGender,
									myMood,
									myMood,
									myAvatar,
									myAlias,
								)
							}>
							TÌM NGƯỜI TÂM SỰ
						</PixelButton>
					</div>

					<div className="text-center pt-2 border-t border-slate-800">
						{showCapsuleInput ? (
							<div className="flex flex-col gap-2">
								<input
									type="text"
									maxLength={50}
									value={newCapsule}
									onChange={(e) =>
										setNewCapsule(e.target.value)
									}
									placeholder="GỬI LỜI NHẮN CHO ĐÊM MAI..."
									className="bg-slate-950 border-2 border-slate-800 p-2 text-sm text-white"
								/>
								<div className="flex gap-2">
									<PixelButton
										className="flex-1 py-1 text-sm"
										onClick={saveCapsule}>
										CHÔN XUỐNG
									</PixelButton>
									<button
										onClick={() =>
											setShowCapsuleInput(false)
										}
										className="text-sm text-slate-600">
										HỦY
									</button>
								</div>
							</div>
						) : (
							<button
								onClick={() => setShowCapsuleInput(true)}
								className="text-sm text-indigo-500 hover:underline uppercase tracking-widest animate-pulse">
								[ + HỘP THƯ TƯƠNG LAI ]
							</button>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default Lobby;
