import { useEffect, useRef, useState } from "react";
import { Button, Field } from "../components/AuthUI";
import TermsSheet from "../components/TermsSheet";
import { socialApi, userApi } from "../services/api";

const providerNames = { kakao: "카카오", naver: "네이버" };

async function exchange(provider) {
  const key = `stilog.${provider}.verifier`;
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  const state = params.get("state");
  const verifier = sessionStorage.getItem(key);
  if (!code || !state || !verifier)
    throw new Error(
      `${providerNames[provider]} 로그인이 완료되지 않았어요. 다시 시도해 주세요.`,
    );
  const result = await socialApi.callback(provider.toUpperCase(), {
    code,
    state,
    verifier,
  });
  sessionStorage.removeItem(key);
  if (result.signupRequired) return result;
  return { user: await userApi.me() };
}

export default function KakaoCallbackPage({
  provider,
  onBack,
  onLoggedIn,
  onRegistered,
}) {
  const request = useRef(null);
  const [signup, setSignup] = useState(null);
  const [agreed, setAgreed] = useState({ terms: false, privacy: false });
  const [sheet, setSheet] = useState(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    request.current ??= exchange(provider);
    request.current
      .then((result) => {
        if (ignore) return;
        if (result.user) onLoggedIn(result);
        else
          setSignup({
            signupToken: result.signupToken,
            name: result.name || "",
            email: result.email || "",
          });
      })
      .catch((e) => {
        if (!ignore) setMessage(e.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage("");
    try {
      const body = {
        ...signup,
        name: signup.name.trim(),
        email: signup.email.trim(),
        consents: agreed,
      };
      await socialApi.signup(body);
      onRegistered({ name: body.name, email: body.email });
    } catch (e) {
      setMessage(e.message);
      setPending(false);
    }
  }

  if (!signup)
    return (
      <main className="signup screen">
        <p className="notice" role="status">
          {message || `${providerNames[provider]} 로그인 중…`}
        </p>
        {message && <Button onClick={onBack}>로그인으로 돌아가기</Button>}
      </main>
    );

  const change = (key) => (event) =>
    setSignup((prev) => ({ ...prev, [key]: event.target.value }));

  return (
    <main className="signup screen">
      <header className="signup-header">
        <h1>회원가입</h1>
      </header>
      <form className="signup-form" onSubmit={submit}>
        <div className="signup-content">
          <div className="fields">
            <Field
              id="kakao-name"
              label="이름"
              maxLength={50}
              required
              value={signup.name}
              onChange={change("name")}
            />
            <Field
              id="kakao-email"
              label="이메일"
              type="email"
              required
              value={signup.email}
              onChange={change("email")}
            />
          </div>
          <div className="consents">
            {[
              ["terms", "서비스 이용약관"],
              ["privacy", "개인정보 처리방침"],
            ].map(([key, label]) => (
              <div className="consent-row" key={key}>
                <label>
                  <input
                    type="checkbox"
                    checked={agreed[key]}
                    onChange={(e) =>
                      setAgreed((prev) => ({
                        ...prev,
                        [key]: e.target.checked,
                      }))
                    }
                  />
                  <span>[필수] {label}에 동의합니다</span>
                </label>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setSheet(key)}
                >
                  보기
                </button>
              </div>
            ))}
          </div>
          {message && (
            <p className="notice" role="status">
              {message}
            </p>
          )}
        </div>
        <Button
          type="submit"
          disabled={
            pending || !signup.name.trim() || !agreed.terms || !agreed.privacy
          }
        >
          가입하기
        </Button>
      </form>
      {sheet && <TermsSheet kind={sheet} onClose={() => setSheet(null)} />}
    </main>
  );
}
