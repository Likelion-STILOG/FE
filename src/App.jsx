import { useCallback, useEffect, useState } from "react";
import SplashPage from "./pages/SplashPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import OnboardingPage from "./pages/OnboardingPage";
import { HomePage, WorksList, NewWork } from "./pages/WorksPages";
import { mockWorks, defaultCustomTypes } from "./data/mockWorks";
import "./App.css";
import "./Onboarding.css";
import "./Works.css";
import "./Workspace.css";
import WorkspacePage from "./pages/WorkspacePage";
import MyPage, { MyProfileEdit } from "./pages/MyPage";
import { createMockWorkspace } from "./data/mockWorkspace";
import { userApi, tokenStore } from "./services/api";
import { toProfile } from "./services/auth";

const routes = [
  "login",
  "signup",
  "intro",
  "profile",
  "occupation",
  "welcome",
  "home",
  "new-task",
  "works",
  "home-empty",
  "works-empty",
  "workspace",
  "mypage",
  "mypage/edit",
];
const publicRoutes = ["splash", "login", "signup"];
const blankProfile = { nickname: "", avatar: "", job: "", name: "", email: "" };
// Use clean browser paths. Keep old shared hash links working during migration.
function legacyRoute() {
  const route = location.hash.startsWith("#/")
    ? location.hash.slice(2).replace(/\/$/, "")
    : "";
  return location.pathname === "/" && routes.includes(route) ? route : null;
}
function currentPage() {
  const route = legacyRoute() || location.pathname.replace(/^\/+|\/+$/g, "");
  return routes.includes(route) ? route : "splash";
}
function normalizeLegacyUrl() {
  const route = legacyRoute();
  if (route)
    history.replaceState(history.state, "", `/${route}${location.search}`);
}

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [profile, setProfile] = useState(blankProfile);
  const [works, setWorks] = useState(() =>
    currentPage().endsWith("-empty") ? [] : mockWorks,
  );
  const [customTypes, setCustomTypes] = useState(defaultCustomTypes);
  const [selectedWork, setSelectedWork] = useState(
    () => new URLSearchParams(location.search).get("work") || "login-api",
  );
  const [workspaceData, setWorkspaceData] = useState(createMockWorkspace);
  const [newWorkOrigin, setNewWorkOrigin] = useState("works");
  // 저장된 토큰이 있으면 사용자 정보를 불러온 뒤에 화면을 보여줘요
  const [ready, setReady] = useState(() => !tokenStore.get());
  useEffect(() => {
    normalizeLegacyUrl();
    const update = () => {
      normalizeLegacyUrl();
      setPage(currentPage());
      setSelectedWork(
        new URLSearchParams(location.search).get("work") || "login-api",
      );
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", update);
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener("hashchange", update);
    };
  }, []);
  const navigate = useCallback((route, { replace = false, workId } = {}) => {
    if (!routes.includes(route) && route !== "splash") return;
    if (route === "new-task")
      setNewWorkOrigin(currentPage().startsWith("home") ? "home" : "works");
    const destination =
      route === "splash"
        ? "/"
        : `/${route}` + (workId ? "?work=" + encodeURIComponent(workId) : "");
    if (location.pathname + location.search !== destination || location.hash) {
      if (replace) history.replaceState(null, "", destination);
      else history.pushState(null, "", destination);
    }
    setPage(route);
    window.scrollTo(0, 0);
  }, []);
  const login = useCallback(
    () => navigate("login", { replace: true }),
    [navigate],
  );
  useEffect(() => {
    if (!tokenStore.get()) return;
    userApi
      .me()
      .then((user) => {
        setProfile(toProfile(user));
        const route = currentPage();
        const onboarding = ["intro", "profile", "occupation", "welcome"];
        if (!user.onboarded && !onboarding.includes(route))
          navigate("intro", { replace: true });
        else if (user.onboarded && publicRoutes.includes(route))
          navigate("home", { replace: true });
      })
      .catch(() => navigate("login", { replace: true }))
      .finally(() => setReady(true));
  }, [navigate]);
  function onRegistered(identity = {}) {
    setProfile({
      ...blankProfile,
      name: identity.name || "",
      email: identity.email || "",
    });
    setWorks(mockWorks);
    setWorkspaceData(createMockWorkspace());
    setCustomTypes(defaultCustomTypes);
    navigate("intro");
  }
  function onLoggedIn({ user }) {
    setProfile(toProfile(user));
    setWorks(mockWorks);
    setWorkspaceData(createMockWorkspace());
    setCustomTypes(defaultCustomTypes);
    navigate(user.onboarded ? "home" : "intro", { replace: true });
  }
  function withdraw() {
    setProfile({ ...blankProfile });
    setWorks([]);
    setWorkspaceData({});
    setCustomTypes(defaultCustomTypes);
    navigate("login", { replace: true });
  }
  function openWork(id) {
    setSelectedWork(id);
    navigate("workspace", { workId: id });
  }
  function createWork(data) {
    const id = globalThis.crypto?.randomUUID?.() || String(Date.now());
    setWorks((prev) => [
      { ...data, id, checkpoint: "", next: "", color: "#fac5c3" },
      ...prev,
    ]);
    return id;
  }
  function update(data) {
    setProfile((prev) => ({ ...prev, ...data }));
  }
  let content;
  if (!ready) content = <SplashPage onContinue={() => {}} />;
  else if (page === "splash") content = <SplashPage onContinue={login} />;
  else if (!publicRoutes.includes(page) && !tokenStore.get())
    content = (
      <LoginPage onSignup={() => navigate("signup")} onLoggedIn={onLoggedIn} />
    );
  else if (page === "login")
    content = (
      <LoginPage onSignup={() => navigate("signup")} onLoggedIn={onLoggedIn} />
    );
  else if (page === "signup")
    content = <SignupPage onBack={login} onRegistered={onRegistered} />;
  else if (page === "home" || page === "home-empty")
    content = (
      <HomePage
        works={page === "home-empty" ? [] : works}
        profile={profile}
        navigate={navigate}
        onOpen={openWork}
      />
    );
  else if (page === "works" || page === "works-empty")
    content = (
      <WorksList
        works={page === "works-empty" ? [] : works}
        navigate={navigate}
        onOpen={openWork}
      />
    );
  else if (page === "new-task")
    content = (
      <NewWork
        navigate={navigate}
        customTypes={customTypes}
        setCustomTypes={setCustomTypes}
        onCreate={createWork}
        onOpen={openWork}
        onBack={() => navigate(newWorkOrigin)}
        profile={profile}
      />
    );
  else if (page === "workspace") {
    const work = works.find((work) => work.id === selectedWork);
    const data = workspaceData[selectedWork] || {
      checkpoints: [],
      links: (work?.links || []).map((link, i) => ({
        ...link,
        id: "new-link-" + i,
        category: "작업",
      })),
    };
    const updateWorkspace = (next) => {
      setWorkspaceData((prev) => ({ ...prev, [selectedWork]: next }));
      setWorks((prev) =>
        prev.map((w) =>
          w.id === selectedWork
            ? {
                ...w,
                links: next.links,
                ...(next.checkpoints[0]?.id !== data.checkpoints[0]?.id
                  ? {
                      checkpoint: next.checkpoints[0]?.date || "",
                      recentCheckpoint: next.checkpoints[0]?.date || "",
                      next: next.checkpoints[0]?.next || "",
                    }
                  : {}),
              }
            : w,
        ),
      );
    };
    content = (
      <WorkspacePage
        key={selectedWork}
        work={work}
        data={data}
        update={updateWorkspace}
        navigate={navigate}
      />
    );
  } else if (page === "mypage")
    content = (
      <MyPage
        profile={profile}
        navigate={navigate}
        onLogout={login}
        onWithdraw={withdraw}
      />
    );
  else if (page === "mypage/edit")
    content = (
      <MyProfileEdit profile={profile} update={update} navigate={navigate} />
    );
  else
    content = (
      <OnboardingPage
        step={page}
        profile={profile}
        update={update}
        navigate={navigate}
      />
    );
  return <div className="app-shell">{content}</div>;
}
