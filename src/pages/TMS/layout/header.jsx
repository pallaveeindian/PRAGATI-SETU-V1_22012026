// src\pages\TMS\layout\header.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import prernaLogo from "../../../assets/prernaHd.png";
import upGovtLogo from "../../../assets/UpgovNoBgImg.png";
import emblemLogo from "../../../assets/EmblemOfndia.png";
import TopNav from "./tms_TopNav";
import { TMS_API } from "../../../api/axios";

/* ================= VALIDATION ================= */

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,12}$/;

const Header = () => {
  const { user } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(1);
  const [mustChange, setMustChange] = useState(false);

  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.body.style.overflow = showModal ? "hidden" : "auto";
  }, [showModal]);

  /* ================= GET STATUS ================= */

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await TMS_API.firstLogin.status(); // ✅ GET API

        if (res?.data?.must_change_password) {
          setMustChange(true);
          setShowModal(true); // auto open
        }
      } catch (err) {
        console.error("Status error:", err);
      }
    };

    fetchStatus();
  }, []);

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value };
    setForm(updated);

    /* live validation */
    if (e.target.name === "newPassword") {
      if (!passwordRegex.test(updated.newPassword)) {
        setErrors({
          ...errors,
          newPassword:
            "8–12 chars, uppercase, lowercase, number & special char required",
        });
      } else {
        setErrors({ ...errors, newPassword: "" });
      }
    }

    if (e.target.name === "confirmPassword") {
      if (updated.confirmPassword !== updated.newPassword) {
        setErrors({ ...errors, confirmPassword: "Passwords do not match" });
      } else {
        setErrors({ ...errors, confirmPassword: "" });
      }
    }
  };

  /* ================= VERIFY OLD PASSWORD ================= */

  const verifyOldPassword = async () => {
    if (!form.oldPassword) {
      alert("Enter Default password");
      return;
    }

    try {
      await TMS_API.firstLogin.verifyPassword({
        old_password: form.oldPassword,
      });

      alert("Default password verified");
      setStep(2);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Default password incorrect");
    }
  };

  /* ================= CHANGE PASSWORD ================= */

  const handleSubmit = async () => {
    const newErrors = {};

    if (!passwordRegex.test(form.newPassword)) {
      newErrors.newPassword =
        "8–12 chars, uppercase, lowercase, number & special char required";
    }

    if (form.newPassword !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    try {
      await TMS_API.firstLogin.changePassword({
        new_password: form.newPassword,
      });

      alert("Password changed successfully");

      setShowModal(false);
      setStep(1);
      setMustChange(false);

      setForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <header className="header">
      {/* LEFT */}
      <div className="header-left">
        <img src={prernaLogo} alt="" className="prerna-logo" />
        <div className="gov-text">
          <span className="pragati-text">PRAGATI SETU</span>
          <span className="header-title">Training Management System</span>
        </div>
      </div>

      {/* RIGHT */}
      <div className="header-right-container">
        <div className="bottom-row">
          <div className="logo-group">
            <img src={upGovtLogo} alt="" className="up-logo" />
            <img src={emblemLogo} alt="" className="stumb" />
          </div>

          <div className="nav-actions">
            <TopNav />

            {/* ✅ ONLY WHEN TRUE */}
            {mustChange && (
              <button
                className="change-pass-btn"
                onClick={() => setShowModal(true)}
              >
                Change Password
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ================= MODAL ================= */}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3 style={{ color: "#000D2E", textAlign: "center" }}>
              Please Change your Password
            </h3>

            {step === 1 && (
              <>
                <input
                  type="password"
                  name="oldPassword"
                  placeholder="System Generated Password"
                  value={form.oldPassword}
                  onChange={handleChange}
                />

                <div className="modal-actions">
                  <button onClick={verifyOldPassword}>Verify</button>
                  <button onClick={() => setShowModal(false)}>Cancel</button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <input
                  type="password"
                  name="newPassword"
                  placeholder="New Password"
                  value={form.newPassword}
                  onChange={handleChange}
                />
                {errors.newPassword && (
                  <div className="error-text">{errors.newPassword}</div>
                )}

                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                />
                {errors.confirmPassword && (
                  <div className="error-text">{errors.confirmPassword}</div>
                )}

                <div className="modal-actions">
                  <button onClick={handleSubmit}>Submit</button>
                  <button onClick={() => setShowModal(false)}>Cancel</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ================= STYLES ================= */}

      <style>{`
       
/* ================= HEADER BASE ================= */

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 24px;
  color: white;
  background: linear-gradient(90deg, #002073, #0093e1);
  min-height: 70px;
  width: 100%;
  box-sizing: border-box;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 0 1 auto;
  min-width: 0;
}

.prerna-logo {
  height: 50px;
  width: auto;
  max-width: 100%;
  object-fit: contain;
  flex-shrink: 0;
}

.gov-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.pragati-text {
  color: #ffd700;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.header-title {
  font-size: 20px;
  white-space: nowrap;
}

.header-right-container {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex: 1 1 auto;
  min-width: 0;
}

.bottom-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  min-width: 0;
  flex-wrap: wrap;
}

.logo-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.logo-group img {
  height: 48px;
  width: 48px;
  object-fit: contain;
  background: white;
  border-radius: 50%;
  padding: 5px;
  box-sizing: border-box;
}

.nav-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
}

.nav-actions > * {
  flex-shrink: 0;
}

.change-pass-btn {
  background: #fd7302;
  color: #fff;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
}

/* ================= PASSWORD MODAL ================= */

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 99999;
  padding: 15px;
  box-sizing: border-box;
}

.modal {
  background: white;
  padding: 16px;
  border-radius: 10px;
  width: 300px;
  max-width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-sizing: border-box;
}

.modal input {
  width: 100%;
  padding: 9px;
  border: 1px solid #ccc;
  border-radius: 6px;
  box-sizing: border-box;
}

.modal-actions {
  display: flex;
  gap: 10px;
}

.modal-actions button {
  flex: 1;
  padding: 8px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.modal-actions button:first-child {
  background: #fd7302;
  color: #fff;
}

.modal-actions button:last-child {
  background: #ccc;
}

.error-text {
  font-size: 12px;
  color: red;
  overflow-wrap: anywhere;
}

/* ================= LARGE DESKTOP ================= */

@media (min-width: 1400px) {
  .header {
    padding: 10px 30px;
    min-height: 76px;
  }

  .prerna-logo {
    height: 55px;
  }

  .header-title {
    font-size: 22px;
  }

  .logo-group img {
    height: 52px;
    width: 52px;
  }

  .change-pass-btn {
    padding: 9px 16px;
    font-size: 14px;
  }
}

/* ================= LAPTOP ================= */

@media (max-width: 1200px) {
  .header {
    padding: 8px 18px;
    gap: 10px;
  }

  .prerna-logo {
    height: 44px;
  }

  .header-left {
    gap: 8px;
  }

  .header-title {
    font-size: 17px;
  }

  .logo-group img {
    height: 42px;
    width: 42px;
  }

  .bottom-row,
  .nav-actions {
    gap: 8px;
  }
}

/* ================= SMALL LAPTOP ================= */

@media (max-width: 1024px) {
  .header {
    padding: 8px 14px;
  }

  .prerna-logo {
    height: 40px;
  }

  .pragati-text {
    font-size: 11px;
  }

  .header-title {
    font-size: 15px;
  }

  .logo-group img {
    height: 36px;
    width: 36px;
  }

  .change-pass-btn {
    padding: 7px 10px;
    font-size: 12px;
  }
}

/* ================= TABLET ================= */

@media (max-width: 900px) {
  .header {
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .header-left {
    flex: 1 1 100%;
    justify-content: center;
  }

  .header-right-container {
    flex: 1 1 100%;
    justify-content: center;
  }

  .bottom-row {
    width: 100%;
    justify-content: center;
    flex-wrap: wrap;
  }

  .nav-actions {
    justify-content: center;
  }
}

/* ================= MOBILE ================= */

@media (max-width: 600px) {
  .header {
    flex-direction: column;
    align-items: center;
    padding: 10px 12px;
    gap: 10px;
  }

  .header-left {
    width: 100%;
    justify-content: center;
    gap: 8px;
  }

  .prerna-logo {
    height: 38px;
  }

  .gov-text {
    align-items: flex-start;
  }

  .pragati-text {
    font-size: 11px;
  }

  .header-title {
    font-size: 14px;
    white-space: normal;
  }

  .header-right-container {
    width: 100%;
  }

  .bottom-row {
    width: 100%;
    justify-content: center;
    gap: 10px;
  }

  .logo-group img {
    height: 34px;
    width: 34px;
  }

  .nav-actions {
    width: 100%;
    justify-content: center;
    gap: 8px;
  }

  .change-pass-btn {
    padding: 7px 12px;
    font-size: 12px;
  }
}

/* ================= SMALL MOBILE ================= */

@media (max-width: 400px) {
  .header {
    padding: 8px;
    gap: 8px;
  }

  .header-left {
    gap: 6px;
  }

  .prerna-logo {
    height: 32px;
  }

  .pragati-text {
    font-size: 10px;
  }

  .header-title {
    font-size: 12px;
  }

  .logo-group img {
    height: 30px;
    width: 30px;
  }

  .nav-actions {
    gap: 6px;
  }

  .change-pass-btn {
    padding: 6px 9px;
    font-size: 11px;
  }

  .modal {
    padding: 14px;
  }
}

/* ================= EXTRA SMALL DEVICES ================= */

@media (max-width: 320px) {
  .prerna-logo {
    height: 28px;
  }

  .header-title {
    font-size: 11px;
  }

  .modal-actions {
    flex-direction: column;
  }
}

      `}</style>
    </header>
  );
};

export default Header;
