export const cvData = {
  about: {
    name: "Ross MacFarlane",
    title: "Staff Software Engineer",
    summary:
      "Staff Software Engineer at FanDuel, leading React Native development for sportsbook and casino apps used by millions of people on iOS and Android. I've been building software since 2009, across desktop, web, cross-platform mobile and native Android, and now focus on mobile architecture, mentoring engineers, and helping teams ship reliable releases.",
    location: "Dunfermline, Scotland",
    // Shown in "At a glance" at the top of the classic site.
    focus: "Mobile apps in React Native, mobile architecture, and mentoring engineers",
    // Optional: the kind of role you're open to, e.g. "Staff or Principal mobile roles, remote or Edinburgh".
    // Leave empty to hide the line.
    lookingFor: "",
    email: "rsmacfarlane88@gmail.com",
    linkedin: "https://www.linkedin.com/in/ross-macfarlane-65616122/",
    github: "https://github.com/rossmacfarlane",
    profilePicture: "profile.webp",
  },

  experience: [
    {
      id: 1,
      company: "FanDuel",
      position: "Staff Software Engineer",
      location: "Edinburgh, Scotland",
      startDate: "2017-08",
      endDate: "Present",
      description:
        "Sportsbook and casino apps used by millions of people on iOS and Android. Joined as an Android engineer and grew into Staff-level React Native leadership.",
      technologies: [
        "React Native",
        "TypeScript",
        "Kotlin",
        "Android",
        "Jest",
        "Redux",
        "Git",
        "CI/CD",
      ],
      logo: "logos/fanduel.svg",
      roles: [
        {
          position: "Staff Software Engineer",
          startDate: "2022-03",
          endDate: "Present",
          description:
            "Lead React Native development across FanDuel's sportsbook and casino apps.",
          achievements: [
            "Drive architecture decisions for the shared React Native codebase behind the iOS and Android apps",
            "Mentor and support mobile engineers across feature teams",
            "Work with product, design and backend teams to shape and deliver high-impact features",
            "Champion code quality, automated testing and CI/CD for mobile releases",
            "Support production incidents and performance work at scale",
          ],
        },
        {
          position: "Senior Software Engineer",
          startDate: "2019-08",
          endDate: "2022-03",
          description:
            "Built and shipped major React Native features for the iOS and Android apps.",
          achievements: [
            "Delivered features end to end, from design through to App Store and Google Play release",
            "Contributed to shared component libraries and mobile architecture patterns",
            "Improved app performance and reliability through profiling and targeted fixes",
          ],
        },
        {
          position: "Software Engineer",
          startDate: "2017-08",
          endDate: "2019-08",
          description:
            "Built native Android features and helped the team move to React Native.",
          achievements: [
            "Built and maintained Android features in Kotlin and Java",
            "Integrated the app with REST APIs and third-party SDKs",
            "Helped the team adopt React Native for cross-platform development",
          ],
        },
      ],
    },
    {
      id: 2,
      company: "Ideagen PLC",
      position: "Development Engineer",
      location: "East Kilbride, Scotland",
      startDate: "2014-02",
      endDate: "2017-08",
      description:
        "Cross-platform iOS and Android apps for compliance and quality management.",
      achievements: [
        "Built cross-platform iOS and Android apps with Appcelerator Titanium and Alloy (MVC), using Backbone.js and Underscore.js",
        "Built and consumed REST APIs connecting the apps to backend services",
        "Wrote unit tests with Jasmine, with TeamCity and Git for CI and source control",
        "Worked in an agile team with daily stand-ups, sprint planning and reviews",
      ],
      technologies: [
        "Appcelerator Titanium",
        "JavaScript",
        "Alloy",
        "Backbone.js",
        "Underscore.js",
        "TeamCity",
        "Git",
        "Jasmine",
      ],
      logo: "logos/ideagen.svg",
    },
    {
      id: 3,
      company: "Agria Pet Insurance",
      position: "Software Developer",
      location: "Aylesbury, England",
      startDate: "2012-06",
      endDate: "2014-02",
      description: "Desktop policy and claims software in C#, C++ and WinForms with SQL Server.",
      achievements: [
        "Built and maintained desktop applications in C#, C++ and WinForms backed by SQL Server",
        "Investigated system faults and shipped software and data fixes",
        "Designed, built and tested new projects and updates to existing software",
        "Worked closely with customers and stakeholders to deliver on time",
      ],
      technologies: ["C#", "C++", "SQL Server", "WinForms"],
      logo: "logos/agria.png",
    },
    {
      id: 4,
      company: "Credosoft",
      position: "Consultant/Developer",
      location: "Glasgow, Scotland",
      startDate: "2010-06",
      endDate: "2012-05",
      description:
        "C# WinForms, Windows services and ASP.NET applications on Oracle.",
      achievements: [
        "Built C# WinForms, Windows services and ASP.NET applications on Oracle",
        "Wrote Oracle PL/SQL for data access and business logic",
        "Worked as a consultant and trainer at customer sites worldwide",
        "Handled testing, documentation and customer support",
      ],
      technologies: [
        "C#",
        "ASP.NET",
        "Oracle",
        "PL/SQL",
        "WinForms",
        "Windows Services",
      ],
      logo: "logos/credosoft.svg",
    },
    {
      id: 6,
      company: "TomRauch.com",
      position: "Flex/ActionScript Developer",
      location: "United Kingdom",
      startDate: "2010-01",
      endDate: "2010-04",
      description: "Interactive web applications in Flex and ActionScript.",
      achievements: ["Built interactive web applications in Flex and ActionScript"],
      technologies: ["Flex", "ActionScript"],
      logo: "logos/tomrauch.svg",
    },
    {
      id: 5,
      company: "MP Locums",
      position: "Web and Database Developer",
      location: "United Kingdom",
      startDate: "2009-06",
      endDate: "2009-11",
      description: "Built the company's new website and extended its database.",
      achievements: [
        "Built a new company website from the ground up",
        "Improved search rankings and social media presence",
        "Extended the database with new features and clearer reporting",
      ],
      technologies: ["Web Development", "Database Development", "SEO"],
      logo: "logos/mplocums.svg",
    },
  ],

  education: [
    {
      id: 1,
      institution: "Heriot-Watt University",
      degree: "BSc (Hons)",
      field: "Computer Science",
      location: "Edinburgh, Scotland",
      startDate: "2006-09",
      endDate: "2010-06",
      description:
        "Studied core computer science including algorithms, software engineering, databases, and operating systems. Completed a final-year project in mobile application development.",
      logo: "logos/hw.svg",
    },
  ],

  // The skills used day to day, shown first on the classic site.
  coreSkills: [
    "TypeScript",
    "React Native",
    "React",
    "JavaScript",
    "Kotlin",
    "Redux",
    "Jest",
    "iOS Development",
    "Android Development",
    "CI/CD",
    "Git",
    "Agile/Scrum",
  ],

  skills: {
    languages: [
      "TypeScript",
      "JavaScript",
      "Kotlin",
      "Java",
      "C#",
      "C++",
      "ActionScript",
      "PL/SQL",
    ],
    frameworks: [
      "React Native",
      "React",
      "Redux",
      "ASP.NET",
      "Alloy",
      "Backbone.js",
      "Flex",
    ],
    tools: [
      "Git",
      "Jest",
      "TeamCity",
      "SQL Server",
      "Oracle",
      "CI/CD",
    ],
    other: [
      "Agile/Scrum",
      "Android Development",
      "iOS Development",
      "Appcelerator Titanium",
      "WinForms",
      "Windows Services",
    ],
  },

  projects: [
    {
      id: 1,
      name: "Interactive CV Website",
      description:
        "This site: a responsive CV built with React and Vite, plus a playful second version, a pretend phone with a terminal, Snake and hidden achievements. Deployed to GitHub Pages with GitHub Actions.",
      technologies: ["React", "Vite", "CSS3", "GitHub Actions", "GitHub Pages"],
      url: "https://rossmacfarlane.github.io/cv/",
      github: "https://github.com/rossmacfarlane/cv",
    },
    {
      id: 2,
      name: "FanDuel Mobile Sportsbook",
      description:
        "Sportsbook and casino apps used by millions of people on iOS and Android. Worked on them from native Android through to leading React Native development as a Staff engineer.",
      technologies: ["React Native", "TypeScript", "Kotlin", "Android", "Jest"],
    },
    {
      id: 3,
      name: "Ideagen Compliance Mobile Apps",
      description:
        "Cross-platform iOS and Android apps for compliance and quality management, built with Appcelerator Titanium.",
      technologies: [
        "Appcelerator Titanium",
        "JavaScript",
        "Alloy",
        "Backbone.js",
        "Jasmine",
      ],
    },
    {
      id: 4,
      name: "Agria Pet Insurance Platform",
      description:
        "Desktop software for managing pet insurance policies and claims, built with C#, C++ and WinForms on SQL Server.",
      technologies: ["C#", "C++", "SQL Server", "WinForms"],
    },
  ],
};
