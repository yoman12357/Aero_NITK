import React, { useState } from 'react';
import './recruitment_page.css';
import Footer from './footer.jsx';
import { saveApplicant, checkDuplicateApplication } from '../firebase.js';
import { Helmet } from 'react-helmet-async';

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
    <>
      <Helmet>
        <title>Join AeroNITK | Recruitment</title>
        <meta
          name="description"
          content="Join Aero NITK! We are looking for passionate students to join our team."
        />
        <link rel="canonical" href="https://aeronitk.in/recruitment" />
      </Helmet>

      <section className="recruitment-section">
        <h2 className="recruitment-title">JOIN AERONITK</h2>

        {isSubmitted ? (
          <div className="recruitment-card recruitment-success-card" role="status">
            <h3 className="recruitment-success-heading">Application Submitted!</h3>
            <p className="recruitment-success-text">
              Your application to join AeroNITK has been submitted successfully. We will review
              your response and get back to you soon.
            </p>
          </div>
        ) : (
          <form className="recruitment-card" onSubmit={handleSubmit} noValidate>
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

            <label>
              NAME
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Your Full Name"
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && <span className="recruitment-error" role="alert">{errors.name}</span>}
            </label>

            <label>
              EMAIL ID
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <span className="recruitment-error" role="alert">{errors.email}</span>}
            </label>

            <label>
              PHONE NUMBER
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                placeholder="10-Digit Mobile Number"
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && <span className="recruitment-error" role="alert">{errors.phone}</span>}
            </label>

            <label>
              ROLL NUMBER
              <input
                type="text"
                name="roll"
                value={formData.roll}
                onChange={handleInputChange}
                required
                placeholder="e.g., 251AI040"
                aria-invalid={Boolean(errors.roll)}
              />
              {errors.roll && <span className="recruitment-error" role="alert">{errors.roll}</span>}
            </label>

            <label>
              DEPARTMENT
              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                required
                aria-invalid={Boolean(errors.department)}
              >
                <option value="" disabled hidden>Select Here</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {errors.department && (
                <span className="recruitment-error" role="alert">{errors.department}</span>
              )}
            </label>

            <label>
              YEAR
              <select
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                required
                aria-invalid={Boolean(errors.year)}
              >
                <option value="" disabled hidden>Select Here</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              {errors.year && <span className="recruitment-error" role="alert">{errors.year}</span>}
            </label>

            <label>
              WHY DO YOU WANT TO JOIN AERONITK?
              <textarea
                name="whyJoin"
                value={formData.whyJoin}
                onChange={handleInputChange}
                required
                placeholder="Tell us about your interest, skills, and motivation for joining AeroNITK..."
                rows="4"
                aria-invalid={Boolean(errors.whyJoin)}
              />
              {errors.whyJoin && (
                <span className="recruitment-error" role="alert">{errors.whyJoin}</span>
              )}
            </label>

            {submitError && (
              <div className="recruitment-error-box" role="alert">
                <span className="recruitment-error-icon">!</span>
                <p>{submitError}</p>
              </div>
            )}

            <button className="apply-btn" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'SUBMITTING...' : 'APPLY NOW'}
            </button>
          </form>
        )}
      </section>
      <Footer />
    </>
  );
};

export default RecruitmentForm;
