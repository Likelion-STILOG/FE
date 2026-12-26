import { useState } from "react";
import { Asset, Button, Field } from "../components/AuthUI";
import TermsSheet from "../components/TermsSheet";
import { auth } from "../services/auth";

const initial = { name: "", email: "", password: "", confirmation: "" };
export default function SignupPage({ onBack, onRegistered }) {
  const [form, setForm] = useState(initial);
  const [consents, setConsents] = useState({ terms: false, privacy: false });
  const [sheet, setSheet] = useState(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const passwordValid =
    /^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9])[!-~]{8,64}$/.test(
      form.password,
    );
  const mismatch = !!form.confirmation && form.password !== form.confirmation;
  const valid =
    form.name.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) &&
    passwordValid &&
    form.password === form.confirmation &&
    consents.terms &&
    consents.privacy;
  function bind(name) {
    return {
      value: form[name],
      onChange: (event) =>
        setForm((previous) => ({ ...previous, [name]: event.target.value })),
    };
  }
  async function submit(event) {
    event.preventDefault();
    if (!valid || pending) return;
    setPending(true);
    setMessage("");
    try {
      const result = await auth.signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        consents,
      });
      onRegistered({
        ...result,
        name: form.name.trim(),
        email: form.email.trim(),
      });
    } catch (error) {
      setMessage(error.message || "다시 시도해 주세요.");
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="signup screen">
      <header className="signup-header">
        <button onClick={onBack} className="icon-button" aria-label="뒤로 가기">
          <Asset file="1379881af078f0e3" />
        </button>
        <h1>회원가입</h1>
      </header>
      <form className="signup-form" onSubmit={submit}>
        <div className="signup-content">
          <div className="fields">
            <Field
              id="signup-name"
              label="이름"
              placeholder="이름을 입력해 주세요"
              autoComplete="name"
              maxLength={50}
              required
              {...bind("name")}
            />
            <Field
              id="signup-email"
              label="이메일"
              placeholder="이메일을 입력해 주세요"
              type="email"
              autoComplete="email"
              required
              {...bind("email")}
            />
            <Field
              id="signup-password"
              label="비밀번호"
              placeholder="비밀번호를 입력해 주세요"
              type="password"
              autoComplete="new-password"
              required
              hint="영문, 숫자, 특수문자 포함 8~64자여야 합니다."
              {...bind("password")}
            />
            <Field
              id="signup-confirmation"
              label="비밀번호 확인"
              placeholder="비밀번호를 다시 입력해 주세요"
              type="password"
              autoComplete="new-password"
              required
              error={mismatch ? "비밀번호가 일치하지 않습니다." : undefined}
              {...bind("confirmation")}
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
                    checked={consents[key]}
                    onChange={(event) =>
                      setConsents((prev) => ({
                        ...prev,
                        [key]: event.target.checked,
                      }))
                    }
                  />
                  <span>[필수] {label}에 동의합니다</span>
                </label>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setSheet(key)}
                  aria-label={`${label} 보기`}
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
        <Button type="submit" disabled={!valid || pending}>
          가입하기
        </Button>
      </form>
      {sheet && <TermsSheet kind={sheet} onClose={() => setSheet(null)} />}
    </main>
  );
}
