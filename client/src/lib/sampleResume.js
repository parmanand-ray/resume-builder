// Landing page, login panel aur template thumbnails me dikhne wala sample resume.
// Ye developer (Parmanand Ray) ka asli resume data hai — portfolio ke data se liya gaya.
// Dhyan rahe: yahan koi bhi fake company, date ya number mat daalna.
import { EMPTY_RESUME } from "./constants";

export const SAMPLE_RESUME = {
  ...EMPTY_RESUME,
  title: "Parmanand Ray – Full Stack Developer",
  personal_info: {
    full_name: "Parmanand Ray",
    profession: "Full Stack Developer",
    email: "parmanand.raay@gmail.com",
    phone: "+91 82949 52890",
    location: "Noida, India",
    linkedin: "linkedin.com/in/parmanand-ray",
    website: "github.com/parmanand-ray",
    image: "", // Photo nahi — Photo template initials (PR) dikhata hai
  },
  professional_summary:
    "Full Stack Web Developer skilled in the MERN stack and PHP — building responsive applications, REST APIs, authentication systems and AI-integrated solutions. Experienced in developing complete web solutions from frontend interfaces to backend APIs, with a focus on clean code, performance and great user experience.",
  experience: [
    {
      company: "Lead Sure Media Pvt. Ltd.",
      position: "Web Developer",
      start_date: "2025-07",
      end_date: "",
      is_current: true,
      description:
        "Develop SEO-optimised web applications using PHP, MySQL, JavaScript and AJAX across multiple client-facing production websites\nEngineer backend logic and optimise database queries for performance and reliability\nImprove organic search visibility by restructuring page hierarchy, metadata and content architecture",
    },
    {
      company: "CODSOFT",
      position: "Web Developer Intern",
      start_date: "2024-07",
      end_date: "2024-08",
      is_current: false,
      description:
        "Built responsive front-end features with HTML, CSS and JavaScript from UI/UX requirements\nDeveloped backend modules and RESTful endpoints using Node.js, Express.js and MongoDB",
    },
  ],
  projects: [
    {
      name: "Talko — Real-Time Chat App",
      type: "React · Node.js · Socket.io",
      link: "https://talko-4x7q.onrender.com/",
      description: "Real-time chat with authentication, live online presence, image sharing and read receipts using Socket.io.",
    },
    {
      name: "ProResume AI — ATS Resume Builder",
      type: "MERN · OpenAI API",
      link: "https://pro-resume-ai.onrender.com/",
      description: "Resume builder for ATS-friendly resumes with AI-generated summaries and job descriptions.",
    },
    {
      name: "WanderLust — Room Renting Platform",
      type: "Node.js · Express · MongoDB · EJS",
      link: "https://wonderlust-jq4y.onrender.com/",
      description: "Room rental platform with authentication, full CRUD, image uploads and MVC architecture.",
    },
    {
      name: "AI Chatbot Web App",
      type: "React · Node.js · Gemini API",
      link: "https://ai-chat-bot-y6lj.onrender.com/",
      description: "Chatbot that lets users talk to an intelligent assistant powered by the Gemini API.",
    },
  ],
  education: [
    {
      institution: "Sandip University, Sijaul, Madhubani",
      degree: "B.Tech",
      field: "Computer Science",
      graduation_date: "2025",
      gpa: "8.4",
    },
  ],
  certifications: [
    { name: "MERN Stack Development", issuer: "Apna College", date: "2024", link: "" },
    { name: "Alpha — DSA with Java", issuer: "Apna College", date: "2023", link: "" },
    { name: "Core Java Training (Top Performer, 91%)", issuer: "Internshala", date: "2023", link: "" },
  ],
  skills: [
    "JavaScript",
    "React.js",
    "Redux Toolkit",
    "Tailwind CSS",
    "Node.js",
    "Express.js",
    "PHP",
    "REST APIs",
    "JWT Auth",
    "Socket.io",
    "MongoDB",
    "MySQL",
    "Git & GitHub",
    "Gemini API",
  ],
};
