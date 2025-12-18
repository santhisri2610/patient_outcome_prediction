import { useRef } from "react";

// ✅ Demo images (stored properly in assets/demo)
import home from "../assets/demo/home.jpg";
import login from "../assets/demo/login.jpg";
import register from "../assets/demo/register.jpg";
import contact from "../assets/demo/contactus.jpg";
import doctor1 from "../assets/demo/doctor1.jpg";
import doctor2 from "../assets/demo/doctor2.jpg";
import doctor3 from "../assets/demo/doctor3.jpg";

const demoSteps = [
  {
    title: "Home Page",
    description:
      "Users land on the Home Page and click the Get Started button to begin using the system.",
    image: home,
    highlight: "highlight-home",
  },
  {
    title: "Login Page",
    description:
      "Registered users log in using their credentials to access the dashboard.",
    image: login,
    highlight: "highlight-login",
  },
  {
    title: "Register Page",
    description:
      "New users create an account by selecting role and completing OTP verification.",
    image: register,
  },
  {
    title: "Contact Us Page",
    description:
      "Users can submit queries or feedback through the Contact Us form.",
    image: contact,
  },
  {
    title: "Doctor Dashboard Overview",
    description:
      "Doctors access predictions, consultations, reports, and analysis modules.",
    image: doctor1,
  },
  {
    title: "Patient Data & Prediction",
    description:
      "Doctors enter patient data and click Predict to generate outcome results.",
    image: doctor2,
    highlight: "highlight-predict",
  },
  {
    title: "Patient Management & Consultations",
    description:
      "Doctors manage assigned patients and respond to consultations.",
    image: doctor3,
  },
];

export default function Demo() {
  const stepRefs = useRef([]);

  const scrollToNext = (index) => {
    stepRefs.current[index + 1]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <>
      {/* INLINE CSS */}
      <style>{`
        body {
          background: linear-gradient(180deg, #b8d3ddff, #cbdff3ff);
        }

        .demo-container {
          max-width: 1200px;
          margin: auto;
          padding: 40px 20px;
        }

        .demo-title {
          text-align: center;
          font-size: 36px;
          color: #0d47a1;
        }

        .demo-subtitle {
          text-align: center;
          color: #555;
          margin-bottom: 50px;
        }

        .demo-step {
          position: relative;
          display: flex;
          align-items: center;
          gap: 30px;
          background: #ffffff;
          padding: 30px;
          border-radius: 20px;
          margin-bottom: 100px;
          box-shadow: 0 12px 35px rgba(13, 71, 161, 0.12);
        }

        .step-badge {
          position: absolute;
          top: -20px;
          left: -20px;
          background: #1976d2;
          color: white;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .demo-text {
          flex: 1;
        }

        .demo-text h2 {
          color: #0d47a1;
          margin-bottom: 6px;
        }

        .demo-text p {
          color: #444;
          line-height: 1.6;
        }

        .demo-image {
          position: relative;
        }

        .demo-image img {
          width: 430px;
          border-radius: 14px;
          border: 4px solid #e3f2fd;
        }

        .demo-arrow {
          position: absolute;
          bottom: -65px;
          left: 50%;
          transform: translateX(-50%);
          width: 52px;
          height: 52px;
          background: #1976d2;
          color: #fff;
          font-size: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          animation: bounce 1.4s infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translate(-50%, 0); }
          50% { transform: translate(-50%, 12px); }
        }

        .highlight-home::after,
        .highlight-login::after,
        .highlight-predict::after {
          position: absolute;
          padding: 6px 14px;
          font-size: 12px;
          border-radius: 20px;
          color: white;
          animation: pulse 1.5s infinite;
        }

        .highlight-home::after {
          content: "Get Started";
          top: 14px;
          right: 20px;
          background: #00c853;
        }

        .highlight-login::after {
          content: "Login";
          top: 45%;
          right: 20px;
          background: #ff9800;
        }

        .highlight-predict::after {
          content: "Predict";
          bottom: 18px;
          right: 20px;
          background: #2196f3;
        }

        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }

        @media (max-width: 900px) {
          .demo-step {
            flex-direction: column;
            text-align: center;
          }

          .demo-image img {
            width: 100%;
          }
        }
      `}</style>

      {/* DEMO CONTENT */}
      <div className="demo-container">
        <h1 className="demo-title">Patient Outcome Predictor – Demo</h1>
        <p className="demo-subtitle">
          Interactive walkthrough with animations and highlights
        </p>

        {demoSteps.map((step, index) => (
          <div
            key={index}
            className="demo-step"
            ref={(el) => (stepRefs.current[index] = el)}
          >
            <div className="step-badge">{index + 1}</div>

            <div className="demo-text">
              <h2>{step.title}</h2>
              <p>{step.description}</p>
            </div>

            <div className={`demo-image ${step.highlight || ""}`}>
              <img src={step.image} alt={step.title} />
            </div>

            {index !== demoSteps.length - 1 && (
              <div
                className="demo-arrow"
                onClick={() => scrollToNext(index)}
              >
                ↓
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
