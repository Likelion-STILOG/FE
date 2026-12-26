import { useState } from "react";
import { Asset, Button, Field } from "../components/AuthUI";
import { auth } from "../services/auth";

export default function LoginPage({ onSignup, onLoggedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const valid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length > 0;
  async function handleAction(action, onSuccess) {
    setPending(true);
    setMessage("");
    try {
      const result = await action();
      onSuccess?.(result);
    } catch (error) {
      setMessage(error.message || "다시 시도해 주세요.");
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="login screen">
      <header className="login-heading">
        <Asset file="235da07cb54ea347" alt="STILOG" />
        <div className="heading-text">
          <h1>
            다시 오셨네요.
            <br />
            작업을 이어가 볼까요?
          </h1>
          <p>로그인하고 당신의 작업을 관리하세요.</p>
        </div>
      </header>
      <div className="login-body">
        <div className="login-actions">
          <form
            className="login-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (valid && !pending)
                handleAction(
                  () => auth.login({ email: email.trim(), password }),
                  (result) => onLoggedIn({ ...result, email: email.trim() }),
                );
            }}
          >
            <div className="fields">
              <Field
                id="login-email"
                label="이메일"
                placeholder="이메일을 입력해 주세요"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <Field
                id="login-password"
                label="비밀번호"
                placeholder="비밀번호를 입력해 주세요"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={!valid || pending}>
              로그인
            </Button>
          </form>
          <div className="social-divider">또는</div>
          <div className="social-buttons">
            {[
              ["kakao", "카카오톡으로"],
              ["naver", "네이버로"],
              ["apple", "Apple로"],
            ].map(([provider, label]) => (
              <Button
                key={provider}
                variant={provider}
                disabled={pending}
                onClick={() => handleAction(() => auth.socialLogin(provider))}
              >
                {label} 계속하기
              </Button>
            ))}
          </div>
          {message && (
            <p className="notice" role="status">
              {message}
            </p>
          )}
        </div>
        <div className="signup-entry">
          <p>아직 계정이 없으신가요?</p>
          <Button variant="outline" onClick={onSignup}>
            회원가입
          </Button>
        </div>
      </div>
    </main>
  );
}
