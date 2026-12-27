import React, { useState } from 'react';
import { saveApplicant, checkDuplicateApplication } from '../../firebase.js';
import HudCardFrame from './HudCardFrame.jsx';
import './RecruitmentPage.css';

const years = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const departments = [
  'Computer Science and Engineering',
  'Artificial Intelligence',
  'Information Technology',
  'Electronics and Communication Engineering',
  'Electrical and Electronics Engineering',
  'Computational and Data Science',
  'Mechanical Engineering',
  'Mathematical and Computational Sciences',
  'Civil Engineering',
  'Chemical Engineering',
  'Metallurgical and Materials Engineering',
  'Mining Engineering'
];

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const ROLL_REGEX = /^\d{3}[A-Z]{2}\d{3}$/;
const RECRUITMENT_YEAR = '2027';

const initialFormData = {
  name: '',
  email: '',
  phone: '',
  roll: '',
  department: '',
  year: '',
  whyJoin: '',
  hp_field: ''
};

const RecruitmentForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [formData, setFormData] = useState(initialFormData);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const validate = (data) => {
    const nextErrors = {};

    if (!data.name) {
      nextErrors.name = 'Name is required.';
    }
    if (!data.email) {
      nextErrors.email = 'Email ID is required.';
    } else if (!EMAIL_REGEX.test(data.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!data.phone) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!PHONE_REGEX.test(data.phone)) {
      nextErrors.phone = 'Please enter a valid 10-digit Indian mobile number.';
    }
    if (!data.roll) {
      nextErrors.roll = 'Roll number is required.';
    } else if (!ROLL_REGEX.test(data.roll)) {
      nextErrors.roll = 'Please enter a valid roll number (e.g., 251AI040).';
    }
    if (!data.department) {
      nextErrors.department = 'Please select your department.';
    }
    if (!data.year) {
      nextErrors.year = 'Please select your year of study.';
    }
    if (!data.whyJoin) {
      nextErrors.whyJoin = 'Please tell us why you want to join AeroNITK.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Honeypot check
    if (formData.hp_field) {
      console.warn('Bot detected via honeypot.');
      return;
    }

    const cleanedData = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      roll: formData.roll.trim().toUpperCase(),
      department: formData.department.trim(),
      year: formData.year.trim(),
      whyJoin: formData.whyJoin.trim()
    };

    const validationErrors = validate(cleanedData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('');
      return;
    }

    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const duplicateCheck = await checkDuplicateApplication({
        rollNo: cleanedData.roll,
        email: cleanedData.email
      });

      if (duplicateCheck.duplicate) {
        setSubmitError('You have already applied with this Roll Number or Email.');
        setIsSubmitting(false);
        return;
      }

      const result = await saveApplicant({
        ...cleanedData,
        source: 'recruitment',
        recruitmentYear: RECRUITMENT_YEAR
      });

      if (result.success) {
        if (window.gtag) {
          window.gtag('event', 'recruitment_apply_submit', {
            event_category: 'Engagement',
            event_label: 'Join AeroNITK'
          });
        }
        setFormData(initialFormData);
        setIsSubmitted(true);
      } else {
        setSubmitError('Something went wrong while submitting your application. Please try again.');
      }
    } catch {
      setSubmitError('Something went wrong while submitting your application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <HudCardFrame
      as="section"
      className="rec-form-card"
      ariaLabel="AeroNITK Application Form"
      sideRails
    >
      <div className="rec-form-header">
        <h2 className="rec-form-title">JOIN AERONITK &bull; APPLICATION FORM</h2>
        <span className="rec-form-crosshair" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <line x1="12" y1="4" x2="12" y2="20" />
            <line x1="4" y1="12" x2="20" y2="12" />
          </svg>
        </span>
      </div>

      <div className="rec-divider" aria-hidden="true">
        <span className="rec-divider-accent" />
      </div>

      <div className="rec-form-panel">
        {isSubmitted ? (
          <div className="rec-success-body" role="status">
            <div className="rec-success-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 className="rec-success-heading">Application Submitted!</h3>
            <p className="rec-success-text">
              Your application to join AeroNITK has been submitted successfully. We will review your
              response and get back to you soon.
            </p>
            <span className="rec-success-meta">STATUS // RECORDED IN SQUADRON ROSTER</span>
          </div>
        ) : (
          <form className="rec-form" onSubmit={handleSubmit} noValidate>
            {/* Honeypot field */}
            <div style={{ display: 'none' }} aria-hidden="true">
              <input
                type="text"
                name="hp_field"
                value={formData.hp_field}
                onChange={handleInputChange}
                tabIndex="-1"
                autoComplete="off"
              />
            </div>

            <div className="rec-form-grid">
              <div className="rec-field">
                <label className="rec-label" htmlFor="rec-name">
                  NAME
                </label>
                <input
                  id="rec-name"
                  className="rec-input"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="Your Full Name"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <span className="rec-field-error" role="alert">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="rec-field">
                <label className="rec-label" htmlFor="rec-email">
                  EMAIL ID
                </label>
                <input
                  id="rec-email"
                  className="rec-input"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="example@nitk.edu.in"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <span className="rec-field-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="rec-field">
                <label className="rec-label" htmlFor="rec-phone">
                  PHONE NUMBER
                </label>
                <input
                  id="rec-phone"
                  className="rec-input"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  placeholder="10-Digit Mobile Number"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && (
                  <span className="rec-field-error" role="alert">
                    {errors.phone}
                  </span>
                )}
              </div>

              <div className="rec-field">
                <label className="rec-label" htmlFor="rec-roll">
                  ROLL NUMBER
                </label>
                <input
                  id="rec-roll"
                  className="rec-input"
                  type="text"
                  name="roll"
                  value={formData.roll}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., 251AI040"
                  aria-invalid={Boolean(errors.roll)}
                />
                {errors.roll && (
                  <span className="rec-field-error" role="alert">
                    {errors.roll}
                  </span>
                )}
              </div>

              <div className="rec-field">
                <label className="rec-label" htmlFor="rec-department">
                  DEPARTMENT
                </label>
                <div className="rec-select-wrap">
                  <select
                    id="rec-department"
                    className={`rec-select ${!formData.department ? 'rec-select-placeholder' : ''}`}
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                    aria-invalid={Boolean(errors.department)}
                  >
                    <option value="" disabled hidden>
                      Select Department
                    </option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <span className="rec-select-chevron" aria-hidden="true">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="8 9 12 5 16 9" />
                      <polyline points="8 15 12 19 16 15" />
                    </svg>
                  </span>
                </div>
                {errors.department && (
                  <span className="rec-field-error" role="alert">
                    {errors.department}
                  </span>
                )}
              </div>

              <div className="rec-field">
                <label className="rec-label" htmlFor="rec-year">
                  YEAR
                </label>
                <div className="rec-select-wrap">
                  <select
                    id="rec-year"
                    className={`rec-select ${!formData.year ? 'rec-select-placeholder' : ''}`}
                    name="year"
                    value={formData.year}
                    onChange={handleInputChange}
                    required
                    aria-invalid={Boolean(errors.year)}
                  >
                    <option value="" disabled hidden>
                      Select Year
                    </option>
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                  <span className="rec-select-chevron" aria-hidden="true">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="8 9 12 5 16 9" />
                      <polyline points="8 15 12 19 16 15" />
                    </svg>
                  </span>
                </div>
                {errors.year && (
                  <span className="rec-field-error" role="alert">
                    {errors.year}
                  </span>
                )}
              </div>

              <div className="rec-field rec-field-full rec-field-textarea">
                <label className="rec-label" htmlFor="rec-why-join">
                  WHY DO YOU WANT TO JOIN AERONITK?
                </label>
                <textarea
                  id="rec-why-join"
                  className="rec-textarea"
                  name="whyJoin"
                  value={formData.whyJoin}
                  onChange={handleInputChange}
                  required
                  placeholder="Tell us about your interest, skills, and motivation for joining AeroNITK..."
                  rows={3}
                  aria-invalid={Boolean(errors.whyJoin)}
                />
                {errors.whyJoin && (
                  <span className="rec-field-error" role="alert">
                    {errors.whyJoin}
                  </span>
                )}
              </div>

              {submitError && (
                <div className="rec-error-box rec-field-full" role="alert">
                  <span className="rec-error-icon" aria-hidden="true">!</span>
                  <p>{submitError}</p>
                </div>
              )}

              <div className="rec-field-full">
                <button className="rec-submit-btn" type="submit" disabled={isSubmitting}>
                  <span className="rec-submit-text">
                    {isSubmitting ? 'SUBMITTING...' : 'APPLY NOW'}
                  </span>
                  <span className="rec-submit-arrow" aria-hidden="true">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 6 15 12 9 18" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </HudCardFrame>
  );
};

export default RecruitmentForm;
