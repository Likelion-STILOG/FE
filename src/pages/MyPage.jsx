import { useEffect, useRef, useState } from "react";
import { Asset, Button, Field } from "../components/AuthUI";
import ProfileCrop from "../components/ProfileCrop";
import { BottomNav } from "./WorksPages";
import { auth } from "../services/auth";
import "../MyPage.css";

const jobs = ["학생", "개발자", "디자이너", "마케터", "교육자", "그 외"];
function displayProfile(profile) {
  return profile;
}
function Avatar({ src, large = false }) {
  return (
    <div className={"mp-avatar" + (large ? " large" : "")}>
      {src ? <img src={src} alt="프로필 사진" /> : "사진"}
    </div>
  );
}
function Confirm({ kind, onClose, onConfirm }) {
  const dialog = useRef(null);
  const [pending, setPending] = useState(false),
    [error, setError] = useState("");
  const withdraw = kind === "withdraw";
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    el.focus();
    return () => {
      if (el.open) el.close();
    };
  }, []);
  async function confirm() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await (withdraw ? auth.withdraw() : auth.logout());
      onConfirm();
    } catch (err) {
      setError(err.message || "다시 시도해 주세요.");
      setPending(false);
    }
  }
  return (
    <dialog
      className="mp-confirm"
      tabIndex={-1}
      ref={dialog}
      aria-labelledby="mp-confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onClose();
      }}
      onClick={(e) => {
        if (e.target === dialog.current && !pending) onClose();
      }}
    >
      <div className="mp-confirm-inner">
        <h2 id="mp-confirm-title" className={withdraw ? "danger" : ""}>
          {withdraw ? "정말 탈퇴하시겠습니까?" : "로그아웃 하시겠어요?"}
        </h2>
        <p>
          {withdraw ? (
            <>
              모든 작업, 체크포인트, 링크가 사라집니다.
              <br />
              삭제된 데이터는 복구할 수 없으니,
              <br />
              신중하게 선택해 주세요.
            </>
          ) : (
            "다시 로그인하면 작업을 이어갈 수 있습니다."
          )}
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="mp-actions">
          <Button disabled={pending} onClick={onClose}>
            {withdraw ? "뒤로가기" : "취소"}
          </Button>
          <Button
            disabled={pending}
            variant="outline"
            className={withdraw ? "danger" : ""}
            onClick={confirm}
          >
            {withdraw ? "회원 탈퇴" : "로그아웃"}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
export default function MyPage({ profile, navigate, onLogout, onWithdraw }) {
  const user = displayProfile(profile);
  const [modal, setModal] = useState(null);
  const rows = [
    ["프로필 수정", () => navigate("mypage/edit")],
    ["로그아웃", () => setModal("logout")],
    ["회원 탈퇴", () => setModal("withdraw")],
  ];
  return (
    <main className="works-screen tab-screen mp-screen">
      <div className="tab-scroll mp-content">
        <div className="mp-logo-row">
          <Asset folder="works" file="92a5e08ac5c2c5ed" alt="STILOG" />
        </div>
        <h1>마이페이지</h1>
        <section className="mp-profile-section">
          <h2>내 프로필</h2>
          <div className="mp-card">
            <div className="mp-card-info">
              <Avatar src={user.avatar} />
              <div className="mp-identity">
                <div className="mp-identity-heading">
                  <strong>{user.nickname}</strong>
                  {user.job && <span>{user.job}</span>}
                </div>
                <p className="mp-name">{user.name}</p>
                <p className="mp-email">{user.email}</p>
              </div>
            </div>
            <Asset
              folder="works"
              file="1e865d2b00d4591e"
              alt="STILOG"
              className="mp-brand"
            />
          </div>
        </section>
        <div className="mp-menu">
          {rows.map(([label, action]) => (
            <button key={label} onClick={action}>
              <span>{label}</span>
              <Asset folder="works" file="63a616107d2925b9" />
            </button>
          ))}
        </div>
      </div>
      <BottomNav active="mypage" navigate={navigate} />
      {modal && (
        <Confirm
          kind={modal}
          onClose={() => setModal(null)}
          onConfirm={modal === "withdraw" ? onWithdraw : onLogout}
        />
      )}
    </main>
  );
}
export function MyProfileEdit({ profile, update, navigate }) {
  const user = displayProfile(profile);
  const [draft, setDraft] = useState({
    nickname: user.nickname,
    job: user.job || "",
    avatar: user.avatar || "",
  });
  const [file, setFile] = useState(null),
    [photoError, setPhotoError] = useState(""),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false);
  const input = useRef(null);
  const valid = Boolean(draft.nickname.trim() && draft.job);
  const back = () => navigate("mypage");
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file);
    },
    [file],
  );
  function select(e) {
    const chosen = e.target.files?.[0];
    e.target.value = "";
    if (!chosen) return;
    if (chosen.type && !chosen.type.startsWith("image/")) {
      setPhotoError("이미지 파일을 선택해 주세요.");
      return;
    }
    setPhotoError("");
    setFile(URL.createObjectURL(chosen));
  }
  async function save(e) {
    e.preventDefault();
    if (!valid || pending) return;
    setPending(true);
    setError("");
    const next = { ...draft, nickname: draft.nickname.trim() };
    try {
      await auth.saveProfile(next);
      update(next);
      back();
    } catch (err) {
      setError(err.message || "다시 시도해 주세요.");
      setPending(false);
    }
  }
  return (
    <main className="works-screen tab-screen mp-edit-screen">
      <header className="mp-edit-header">
        <button aria-label="뒤로 가기" onClick={back}>
          <Asset folder="works" file="924cb81904ce3441" />
        </button>
        <h1>프로필 수정</h1>
      </header>
      <form className="mp-edit-form" onSubmit={save}>
        <div className="tab-scroll mp-edit-content">
          <section className="mp-photo-editor" aria-label="프로필 사진">
            <Avatar src={draft.avatar} large />
            <input
              type="file"
              ref={input}
              accept="image/*"
              hidden
              onChange={select}
            />
            <div className="mp-photo-actions">
              <button type="button" onClick={() => input.current.click()}>
                프로필 사진 변경
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, avatar: "" }));
                  setPhotoError("");
                }}
              >
                기본 이미지 사용
              </button>
            </div>
            {photoError && (
              <p className="error" role="alert">
                {photoError}
              </p>
            )}
          </section>
          <Field
            id="mp-nickname"
            label="닉네임"
            placeholder="닉네임을 입력해 주세요"
            value={draft.nickname}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, nickname: e.target.value }))
            }
            error={
              !draft.nickname.trim() ? "닉네임은 필수 항목입니다." : undefined
            }
            autoComplete="nickname"
          />
          <fieldset className="mp-job-field">
            <legend>직군</legend>
            <div className="mp-jobs">
              {jobs.map((job) => (
                <label
                  key={job}
                  className={draft.job === job ? "selected" : ""}
                >
                  <input
                    type="radio"
                    name="mp-job"
                    value={job}
                    checked={draft.job === job}
                    onChange={() => setDraft((prev) => ({ ...prev, job }))}
                  />
                  {job}
                </label>
              ))}
            </div>
            {!draft.job && <p className="error">직군을 선택해 주세요.</p>}
          </fieldset>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="mp-actions">
          <Button variant="outline" onClick={back} disabled={pending}>
            뒤로가기
          </Button>
          <Button type="submit" disabled={!valid || pending}>
            저장하기
          </Button>
        </div>
      </form>
      <BottomNav active="mypage" navigate={navigate} />
      {file && (
        <ProfileCrop
          url={file}
          onCancel={() => setFile(null)}
          onConfirm={(avatar) => {
            setDraft((prev) => ({ ...prev, avatar }));
            setFile(null);
          }}
        />
      )}
    </main>
  );
}
