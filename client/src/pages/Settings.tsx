import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Bot,
  Check,
  AlertTriangle,
  LockKeyhole,
  Mail,
  Moon,
  LogOut,
  Sun,
  Trash2,
  UserRound,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { updateUser } from "../services/authService";

const aiRoles = [
  { id: "balanced", name: "Balanced", description: "Helpful and concise responses" },
  { id: "productive", name: "Productive", description: "Direct, action-focused guidance" },
  { id: "creative", name: "Creative", description: "Explores ideas and alternatives" },
];

const getTokenPayload = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const encodedPayload = token.split(".")[1];
    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

const getInitialName = () => {
  const payload = getTokenPayload();
  return localStorage.getItem("taskflow-profile-name") || payload?.username || payload?.name || "TaskFlow User";
};

const getInitialEmail = () => {
  const payload = getTokenPayload();
  return localStorage.getItem("taskflow-profile-email") || payload?.email || "";
};

const getInitialId = () =>{
  const payload = getTokenPayload();
  return payload?.user_id || null;
}

const Settings = () => {
  const navigate = useNavigate();
  const [response , setResponse ] = useState<any>(null);
  const userId = getInitialId();
  const {theme, toggleTheme } = useTheme();
  const [name, setName] = useState(getInitialName);
  const [email, setEmail] = useState(getInitialEmail);
  const [role, setRole] = useState(() => localStorage.getItem("taskflow-ai-role") || "balanced");
  const [notifications, setNotifications] = useState(
    () => localStorage.getItem("taskflow-notifications") !== "false",
  );
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const flashSaved = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/signin");
  };

  const handleUpdateNameAndEmail = async()=>{
    try {
      const res = await updateUser({name ,email , userId});
      localStorage.setItem("taskflow-profile-name", name.trim() || "TaskFlow User");
      localStorage.setItem("taskflow-profile-email", email.trim());
      localStorage.setItem("taskflow-ai-role", role);
      localStorage.setItem("taskflow-notifications", String(notifications));
      setName(name.trim());
      setEmail(email.trim());
      setResponse(res);
      setSaveError(false);
    } catch (error: any) {
      setResponse({
        data: {
          message: error.response?.data?.message || "Could not save your profile. Please try again.",
        },
      });
      setSaveError(true);
    }
    flashSaved();
  }
  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
          <p className="mt-2 text-base md:text-lg text-gray-500 dark:text-gray-400">Manage your account and preferences</p>
        </div>
        {saved && (
          <div className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-base font-medium ${saveError ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400" : "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400"}`} role={saveError ? "alert" : "status"}>
            {saveError ? <AlertTriangle size={16} /> : <Check size={16} />}{response?.data?.message ?? "Something went wrong"}
          </div>
        )}
      </div>

        <div className="space-y-5">
          <section id="profile" className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 md:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">
                <UserRound size={21} /> {}
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-gray-100">Profile</h2>
                <p className="text-base md:text-lg text-gray-500 dark:text-gray-400">Personal account information</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-base md:text-lg font-medium text-gray-700 dark:text-gray-300">
                Display name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base md:text-lg text-gray-900 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-purple-950"
                />
              </label>
              <label className="text-base md:text-lg font-medium text-gray-700 dark:text-gray-300">
                Email address
                <input
                  disabled
                  value={email}
                  placeholder="you@example.com"
                  type="email"
                  className="mt-2 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3.5 text-base md:text-lg text-gray-500 outline-none dark:border-gray-700 dark:bg-gray-700 dark:text-gray-400"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end">
              <button onClick={handleUpdateNameAndEmail} className="rounded-xl bg-purple-600 px-5 py-3 text-base md:text-lg font-semibold text-white transition hover:bg-purple-700">
                Save profile
              </button>
            </div>
          </section>

          <section id="appearance" className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 md:p-6">
            <div className="mb-5">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-gray-100">Appearance</h2>
              <p className="mt-1 text-base md:text-lg text-gray-500 dark:text-gray-400">Choose how TaskFlow looks on this device</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { id: "light", label: "Light", icon: Sun },
                { id: "dark", label: "Dark", icon: Moon },
              ].map(({ id, label, icon: Icon }) => {
                const selected = theme === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      if (!selected) toggleTheme();
                    }}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-purple-500 bg-purple-50 ring-2 ring-purple-100 dark:bg-purple-950/30 dark:ring-purple-950"
                        : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
                    }`}
                  >
                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${selected ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"}`}>
                      <Icon size={18} />
                    </div>
                    <div className="flex-1">
                      <p className="text-base md:text-lg font-semibold text-gray-900 dark:text-gray-100">{label}</p>
                      <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">{id === "light" ? "Bright workspace" : "Easy on the eyes"}</p>
                    </div>
                    {selected && <Check size={17} className="text-purple-600 dark:text-purple-400" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section id="tasky-ai" className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 md:p-6">
            <div className="mb-5">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-gray-100">Tasky AI</h2>
              <p className="mt-1 text-base md:text-lg text-gray-500 dark:text-gray-400">Choose how Tasky responds to you</p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {aiRoles.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setRole(item.id)}
                  className={`relative rounded-xl border p-4 text-left transition ${
                    role === item.id
                      ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30"
                      : "border-gray-200 hover:border-gray-300 dark:border-gray-700"
                  }`}
                >
                  {role === item.id && <Check size={16} className="absolute right-3 top-3 text-purple-600 dark:text-purple-400" />}
                  <Bot size={20} className={role === item.id ? "text-purple-600 dark:text-purple-400" : "text-gray-400"} />
                  <p className="mt-3 text-base md:text-lg font-semibold text-gray-900 dark:text-gray-100">{item.name}</p>
                  <p className="mt-1 text-sm md:text-base leading-relaxed text-gray-500 dark:text-gray-400">{item.description}</p>
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                  <Bell size={18} />
                </div>
                <div>
                  <p className="text-base md:text-lg font-medium text-gray-900 dark:text-gray-100">Notifications</p>
                  <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">Task and AI updates</p>
                </div>
              </div>
              <button
                onClick={() => setNotifications((value) => !value)}
                className={`relative h-6 w-11 rounded-full transition ${notifications ? "bg-purple-600" : "bg-gray-300 dark:bg-gray-700"}`}
                aria-label="Toggle notifications"
              >
                <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${notifications ? "left-6" : "left-1"}`} />
              </button>
            </div>
          </section>

          <section id="security" className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 md:p-6">
            <div className="mb-2">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-gray-100">Security</h2>
              <p className="mt-1 text-base md:text-lg text-gray-500 dark:text-gray-400">Protect your TaskFlow account</p>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-base md:text-lg font-semibold">Security services unavailable</p>
                <p className="mt-0.5 text-sm md:text-base opacity-80">Email, password, and account deletion services are temporarily unavailable.</p>
              </div>
            </div>

            <button disabled className="mt-4 flex w-full cursor-not-allowed items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-left opacity-60 dark:border-gray-700">
              <Mail size={18} className="text-gray-500 dark:text-gray-400" />
              <div className="flex-1">
                <p className="text-base md:text-lg font-medium text-gray-900 dark:text-gray-100">Change email address</p>
                <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">{email || "No email configured"}</p>
              </div>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs md:text-sm font-semibold text-gray-500 dark:bg-gray-800 dark:text-gray-400">Unavailable</span>
            </button>

            <button disabled className="mt-3 flex w-full cursor-not-allowed items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-left opacity-60 dark:border-gray-700">
              <LockKeyhole size={18} className="text-gray-500 dark:text-gray-400" />
              <div className="flex-1">
                <p className="text-base md:text-lg font-medium text-gray-900 dark:text-gray-100">Change password</p>
                <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">Update your account password</p>
              </div>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs md:text-sm font-semibold text-gray-500 dark:bg-gray-800 dark:text-gray-400">Unavailable</span>
            </button>

            <div className="mt-5 border-t border-gray-100 pt-5 dark:border-gray-800">
              <button onClick={handleLogout} className="mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-gray-700 transition hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">
                <LogOut size={18} />
                <div className="flex-1">
                  <p className="text-base md:text-lg font-semibold">Sign out</p>
                  <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">Sign out of this account</p>
                </div>
              </button>
              <button disabled className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-left text-red-600 opacity-60 dark:text-red-400">
                <Trash2 size={18} />
                <div className="flex-1">
                  <p className="text-base md:text-lg font-semibold">Delete account</p>
                  <p className="text-sm md:text-base text-red-500/80 dark:text-red-400/70">Permanently remove your account</p>
                </div>
              </button>
            </div>
          </section>
        </div>
      </div>
   
  );
};

export default Settings;
