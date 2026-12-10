// src/pages/LoginComps/AdminLogin.jsx
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import api, { AUTH_API } from "../../api/axios";
import { setAuth, clearAuth } from "../../utils/storage";
import prernaLogo from "../../assets/BDOLogo.png";

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [captchaImage, setCaptchaImage] = useState("");
  const [captchaValue, setCaptchaValue] = useState("");
  const [error, setError] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const MAX_ATTEMPTS = 4;

  const { register, handleSubmit } = useForm();

  const loadCaptcha = async () => {
    try {
      const res = await AUTH_API.captcha();
      setCaptchaImage(res.data.image);
    } catch (err) {
      console.error("Captcha load error:", err);
    }
  };

  useEffect(() => {
    loadCaptcha();
  }, []);

  const onSubmit = async (data) => {
    setError("");

    try {
      clearAuth();

      const res = await api.post(
        "/auth/login/",
        {
          username: data.username,
          password: data.password,
          captcha: captchaValue,
        },
        {
          headers: { "X-App-Client": "TMS_WEB" },
        },
      );

      const { access, user: resUser } = res.data || {};

      if (!access) {
        setError("Login response missing access token");
        setCaptchaValue("");
        loadCaptcha();
        return;
      }

      // Role verify
      if (Number(resUser?.role_id) !== 9) {
        setError("You are not authorized to access this portal.");
        setCaptchaValue("");
        loadCaptcha();
        return;
      }

      setFailedAttempts(0);
      setAuth({ access, user: resUser });

      window.location.replace("/admin/dashboard");
    } catch (err) {
      const errData = err?.response?.data || { detail: "Login failed" };
      const errorDetail = errData.detail || errData.message || "Login failed";
      const isCaptchaIssue = errorDetail.toLowerCase().includes("captcha");

      if (!isCaptchaIssue) setFailedAttempts((prev) => prev + 1);

      setError(errorDetail);
      setCaptchaValue("");
      loadCaptcha();
    }
  };

  return (
    <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
      <div className="logo-header">
        <img src={prernaLogo} alt="Support Portal" className="app-logo" />
      </div>

      <div className="form-header-text">
        <h2>SUPPORT ADMIN LOGIN</h2>

        <p
          style={{
            fontWeight: "900",
            fontSize: "16px",
            color: "#d32f2f",
            marginTop: "10px",
            marginBottom: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          PMU ADMIN PORTAL
        </p>
      </div>

      <label className="block-label">Username</label>
      <input
        className="form-input"
        {...register("username", { required: true })}
      />

      <label className="block-label">Password</label>
      <div className="password-wrapper">
        <input
          type={showPassword ? "text" : "password"}
          className="form-input"
          autoComplete="off"
          {...register("password", { required: true })}
        />
        <span
          className="eye-icon"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      {failedAttempts > 0 &&
        failedAttempts < MAX_ATTEMPTS &&
        !error?.toLowerCase().includes("captcha") && (
          <div className="error">
            Wrong password. Attempts left: {MAX_ATTEMPTS - failedAttempts}
          </div>
        )}

      <label className="block-label">Captcha</label>
      <div className="captcha-wrapper">
        <div className="captcha-image">
          <img
            src={captchaImage || undefined}
            alt="captcha"
            style={{ width: 180, height: 50 }}
          />
          <button type="button" onClick={loadCaptcha}>
            Refresh
          </button>
        </div>
        <input
          type="text"
          className="form-input captcha-input"
          placeholder="Enter captcha"
          style={{ textTransform: "uppercase" }}
          value={captchaValue}
          onChange={(e) => setCaptchaValue(e.target.value)}
        />
      </div>

      {error && <p className="error">{error}</p>}

      {failedAttempts >= MAX_ATTEMPTS &&
        !error?.toLowerCase().includes("captcha") && (
          <div className="error">
            Password incorrect. Too many failed attempts.
          </div>
        )}

      <button className="log-in" type="submit">
        Log In
      </button>
    </form>
  );
}
