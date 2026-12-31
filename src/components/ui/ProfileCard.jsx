import React, { useEffect, useState } from "react";
import { FaEnvelope, FaLinkedin, FaUserCircle } from "react-icons/fa";
import "./ProfileCard.css";

function formatExternalUrl(url) {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const ProfileCard = ({ name, email, image, linkedin, company, message, questions }) => {
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [image]);

  const linkedinHref = formatExternalUrl(linkedin);

  const handleOpenLinkedIn = (e) => {
    e.stopPropagation(); // prevents bubbling
    if (linkedinHref) {
      window.open(linkedinHref, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="profile-card">
      <div
        className="profile-card-image-wrapper"
        onClick={handleOpenLinkedIn}
        style={{ cursor: linkedinHref ? "pointer" : "default" }}
      >
        {image && !hasImageError ? (
          <img
            src={image}
            alt={name}
            className="profile-card-image"
            onError={() => setHasImageError(true)}
          />
        ) : (
          <FaUserCircle className="profile-card-default-icon" />
        )}
      </div>

      <div className="profile-card-info">
        <span className="profile-card-name">{name}</span>

        {linkedinHref && (
          <span
            className="profile-card-linkedin-icon"
            onClick={handleOpenLinkedIn}
            style={{ cursor: "pointer" }}
          >
            <FaLinkedin />
          </span>
        )}
      </div>

      {company && <p className="profile-card-company">{company}</p>}
      {email && (
        <a
          href={`mailto:${email}`}
          className="profile-card-email"
          onClick={(e) => e.stopPropagation()}
        >
          <FaEnvelope />
          <span>{email}</span>
        </a>
      )}
      {message && <p className="profile-card-message">“{message}”</p>}
      {questions && (
        <p className="profile-card-question">
          <strong>Question:</strong> {questions}
        </p>
      )}
    </div>
  );
};

export default ProfileCard;
