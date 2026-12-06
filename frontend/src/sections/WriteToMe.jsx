import { useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { getChapter, profile } from '../data/portfolio';
import { submitContact } from '../lib/api';
import ChapterHead from '../components/ChapterHead';
import MagneticButton from '../components/MagneticButton';
import './WriteToMe.css';

/** Same rules as the Java backend (ContactRequest.java), checked early for quick feedback. */
function validate({ name, email, message }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Please tell me your name.';
  else if (name.trim().length > 80) errors.name = 'Name must be 80 characters or fewer.';
  if (!email.trim()) errors.email = 'Please add your email so I can reply.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "That email address doesn't look right.";
  if (message.trim().length < 10) errors.message = 'Message must be at least 10 characters.';
  else if (message.trim().length > 2000) errors.message = 'Message must be 2000 characters or fewer.';
  return errors;
}

const EMPTY = { name: '', email: '', message: '', website: '' };

/**
 * Chapter 10 — Write to me (Contact).
 * The form is a postcard. It is only "posted" (flip, postmark, fly away)
 * after the Spring Boot API really answers 201 Created.
 * Validation errors from the server are shown next to each field.
 */
export default function WriteToMe() {
  const card = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [serverMessage, setServerMessage] = useState('');
  const [slow, setSlow] = useState(false); // true when the server is taking a while to wake up

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((err) => ({ ...err, [field]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validate(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      card.current.querySelector(`[name="${Object.keys(clientErrors)[0]}"]`)?.focus();
      wiggle();
      return;
    }

    setStatus('sending');
    setServerMessage('');
    const slowTimer = setTimeout(() => setSlow(true), 4000);
    try {
      await submitContact(values);
      setStatus('sent');
      postCard();
    } catch (err) {
      setStatus('error');
      setErrors(err.fieldErrors || {});
      setServerMessage(err.message);
      wiggle();
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
    }
  };

  const wiggle = () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(card.current, { x: -10 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.3)' });
  };

  // The success animation: postmark lands, card flips over and flies off, a note appears.
  const postCard = () => {
    const reduce = prefersReducedMotion();
    gsap
      .timeline()
      .fromTo('.postcard__postmark', { scale: 3, autoAlpha: 0, rotate: -30 }, { scale: 1, autoAlpha: 1, rotate: -12, duration: reduce ? 0 : 0.35, ease: 'power4.in' })
      .to(card.current, { rotateY: 180, duration: reduce ? 0 : 0.8, ease: 'power3.inOut' }, '+=0.4')
      .to(card.current, { x: reduce ? 0 : '120vw', rotate: 18, y: -120, duration: reduce ? 0 : 0.9, ease: 'power3.in' }, '+=0.3')
      .fromTo('.postcard__thanks', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6 }, '-=0.2');
  };

  const reset = () => {
    setValues(EMPTY);
    setStatus('idle');
    gsap.set(card.current, { clearProps: 'all' });
    gsap.set('.postcard__postmark', { autoAlpha: 0 });
    gsap.set('.postcard__thanks', { autoAlpha: 0 });
  };

  const fieldProps = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: update(name),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  });

  const FieldError = ({ name }) =>
    errors[name] ? (
      <span className="postcard__error" id={`contact-${name}-error`} role="alert">
        {errors[name]}
      </span>
    ) : null;

  return (
    <section id="write-to-me" className="chapter write" aria-label="Contact">
      <ChapterHead chapter={getChapter('write-to-me')} intro="Have an internship, a project or a book recommendation? Send a postcard." />

      <div className="write__layout">
        <div className="postcard-stage">
          <form className="postcard" ref={card} onSubmit={onSubmit} noValidate aria-busy={status === 'sending'}>
            <div className="postcard__left">
              <label className="label" htmlFor="contact-message">
                your message
              </label>
              <textarea {...fieldProps('message')} rows={7} placeholder="Hi Sanjana, I saw your currency detection project…" maxLength={2000} />
              <FieldError name="message" />
            </div>

            <div className="postcard__right">
              <div className="postcard__stamp" aria-hidden="true">
                <span className="kannada">ಪತ್ರ</span>
              </div>
              <span className="postcard__postmark label" aria-hidden="true">
                received · {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>

              <label className="label" htmlFor="contact-name">
                from
              </label>
              <input {...fieldProps('name')} type="text" autoComplete="name" placeholder="Your name" maxLength={80} />
              <FieldError name="name" />

              <label className="label" htmlFor="contact-email">
                reply to
              </label>
              <input {...fieldProps('email')} type="email" autoComplete="email" placeholder="you@example.com" maxLength={120} />
              <FieldError name="email" />

              {/* Honeypot: hidden from people, bots fill it in. Must stay empty. */}
              <div className="postcard__hp" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input {...fieldProps('website')} type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <p className="postcard__to serif">
                To: {profile.fullName}
                <br />
                {profile.location}
              </p>

              <MagneticButton type="submit" disabled={status === 'sending'} cursor="post">
                {status === 'sending' ? 'posting…' : 'post it'} <span aria-hidden="true">→</span>
              </MagneticButton>
            </div>

            {slow && (
              <p className="postcard__server postcard__server--info" role="status">
                Waking the server up, this can take up to a minute the first time…
              </p>
            )}

            {serverMessage && status === 'error' && (
              <p className="postcard__server" role="alert">
                {serverMessage}
              </p>
            )}
          </form>

          <div className="postcard__thanks" role="status" aria-live="polite">
            {status === 'sent' && (
              <>
                <p className="serif">Posted! Thank you, I'll write back soon.</p>
                <button type="button" className="sticker-btn" onClick={reset}>
                  write another
                </button>
              </>
            )}
          </div>
        </div>

        <aside className="write__stamps" aria-label="Other ways to reach me">
          <a className="stamp stamp--mail" href={`mailto:${profile.email}`} data-cursor="email">
            <span className="label">email</span>
            <span className="stamp__value">{profile.email}</span>
          </a>
          <a className="stamp stamp--gh" href={profile.github} target="_blank" rel="noreferrer" data-cursor="github">
            <span className="label">github</span>
            <span className="stamp__value">psanjana72006-star</span>
          </a>
          <a className="stamp stamp--in" href={profile.linkedin} target="_blank" rel="noreferrer" data-cursor="linkedin">
            <span className="label">linkedin</span>
            <span className="stamp__value">p-sanjana</span>
          </a>
        </aside>
      </div>
    </section>
  );
}
