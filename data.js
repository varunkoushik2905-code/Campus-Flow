// ============================================================
// DATA.JS - CampusFlow Sample Data (Simulates MongoDB Database)
// ============================================================
// In a real app, this data comes from MongoDB via REST APIs.
// Here we use JavaScript objects + localStorage for demo.
// ============================================================

const DEFAULT_TIMETABLE = [
  { id:1, day:"Mon", subject:"Data Structures", start:"09:00", end:"10:00", room:"Room 301", faculty:"Dr. Kumar", color:"from-indigo-500 to-blue-500" },
  { id:2, day:"Mon", subject:"Operating Systems", start:"10:15", end:"11:15", room:"Room 204", faculty:"Prof. Sharma", color:"from-purple-500 to-pink-500" },
  { id:3, day:"Mon", subject:"DBMS Lab", start:"11:30", end:"13:00", room:"Lab 102", faculty:"Dr. Reddy", color:"from-emerald-500 to-teal-500" },
  { id:4, day:"Tue", subject:"Computer Networks", start:"09:00", end:"10:00", room:"Room 305", faculty:"Dr. Patel", color:"from-orange-500 to-red-500" },
  { id:5, day:"Tue", subject:"Mathematics III", start:"10:15", end:"11:15", room:"Room 201", faculty:"Prof. Iyer", color:"from-cyan-500 to-blue-500" },
  { id:6, day:"Tue", subject:"Data Structures Lab", start:"14:00", end:"16:00", room:"Lab 101", faculty:"Dr. Kumar", color:"from-indigo-500 to-blue-500" },
  { id:7, day:"Wed", subject:"Operating Systems", start:"09:00", end:"10:00", room:"Room 204", faculty:"Prof. Sharma", color:"from-purple-500 to-pink-500" },
  { id:8, day:"Wed", subject:"Soft Skills", start:"10:15", end:"11:15", room:"Room 401", faculty:"Ms. Anjali", color:"from-pink-500 to-rose-500" },
  { id:9, day:"Wed", subject:"DBMS", start:"11:30", end:"12:30", room:"Room 302", faculty:"Dr. Reddy", color:"from-emerald-500 to-teal-500" },
  { id:10, day:"Thu", subject:"Data Structures", start:"09:00", end:"10:00", room:"Room 301", faculty:"Dr. Kumar", color:"from-indigo-500 to-blue-500" },
  { id:11, day:"Thu", subject:"Computer Networks Lab", start:"10:15", end:"12:15", room:"Lab 103", faculty:"Dr. Patel", color:"from-orange-500 to-red-500" },
  { id:12, day:"Thu", subject:"Mathematics III", start:"14:00", end:"15:00", room:"Room 201", faculty:"Prof. Iyer", color:"from-cyan-500 to-blue-500" },
  { id:13, day:"Fri", subject:"DBMS", start:"09:00", end:"10:00", room:"Room 302", faculty:"Dr. Reddy", color:"from-emerald-500 to-teal-500" },
  { id:14, day:"Fri", subject:"Computer Networks", start:"10:15", end:"11:15", room:"Room 305", faculty:"Dr. Patel", color:"from-orange-500 to-red-500" },
  { id:15, day:"Fri", subject:"Project Work", start:"14:00", end:"16:00", room:"Lab 201", faculty:"Dr. Kumar", color:"from-violet-500 to-purple-500" },
  { id:16, day:"Sat", subject:"Sports / Library", start:"09:00", end:"11:00", room:"Ground / Library", faculty:"—", color:"from-yellow-500 to-orange-500" },
];

const DEFAULT_ASSIGNMENTS = [
  { id:1, title:"DSA Lab Report #5", subject:"Data Structures", due:"2026-05-15", desc:"Implement binary search tree operations", status:"pending" },
  { id:2, title:"OS Process Scheduling", subject:"Operating Systems", due:"2026-05-18", desc:"Compare FCFS, SJF, Round Robin algorithms", status:"pending" },
  { id:3, title:"ER Diagram - Library System", subject:"DBMS", due:"2026-05-10", desc:"Design complete ER diagram with normalization", status:"overdue" },
  { id:4, title:"CN Packet Tracer Lab", subject:"Computer Networks", due:"2026-05-08", desc:"Configure VLAN and subnetting", status:"submitted" },
  { id:5, title:"Math Assignment Unit 3", subject:"Mathematics III", due:"2026-05-20", desc:"Solve differential equations problems 1-20", status:"pending" },
];

const DEFAULT_EVENTS = [
  { id:1, title:"TechFest 2026 Hackathon", date:"2026-05-16", time:"09:00 AM", venue:"Main Auditorium", category:"tech", desc:"24-hour coding competition with exciting prizes", registered:true },
  { id:2, title:"Cultural Night - Rhythm", date:"2026-05-20", time:"06:00 PM", venue:"Open Air Theatre", category:"cultural", desc:"Annual cultural fest with music, dance performances", registered:false },
  { id:3, title:"Guest Lecture: AI in Healthcare", date:"2026-05-22", time:"02:00 PM", venue:"Seminar Hall B", category:"academic", desc:"Industry expert talk on AI/ML applications", registered:true },
  { id:4, title:"Inter-College Cricket Tournament", date:"2026-05-25", time:"08:00 AM", venue:"Sports Ground", category:"sports", desc:"Annual cricket tournament between colleges", registered:false },
  { id:5, title:"Workshop: Cloud Computing", date:"2026-05-28", time:"10:00 AM", venue:"Lab 201", category:"tech", desc:"Hands-on AWS and Docker workshop", registered:false },
  { id:6, title:"Farewell Party - 2026 Batch", date:"2026-06-01", time:"05:00 PM", venue:"Main Auditorium", category:"cultural", desc:"Sending off the graduating batch with love", registered:true },
];

const DEFAULT_CLUBS = [
  { id:1, name:"CodeCraft - Coding Club", emoji:"💻", members:120, desc:"Competitive programming, hackathons, DSA practice", joined:true },
  { id:2, name:"IEEE Student Branch", emoji:"⚡", members:85, desc:"Tech talks, paper presentations, industry visits", joined:true },
  { id:3, name:"Robotics Club", emoji:"🤖", members:45, desc:"Build robots, IoT projects, Arduino workshops", joined:false },
  { id:4, name:"Literary Society", emoji:"📖", members:60, desc:"Debates, quizzes, creative writing, MUN", joined:false },
  { id:5, name:"Photography Club", emoji:"📸", members:70, desc:"Photo walks, editing workshops, exhibitions", joined:true },
  { id:6, name:"Sports Committee", emoji:"⚽", members:100, desc:"Organize sports events, inter-college tournaments", joined:false },
];

const DEFAULT_ANNOUNCEMENTS = [
  { id:1, club:"CodeCraft", title:"Weekly Contest #15 Results", date:"2026-05-12", content:"Congratulations to winners! Next contest: Saturday 6PM", urgent:false },
  { id:2, club:"IEEE", title:"Industry Visit to TCS - Register Now", date:"2026-05-11", content:"Limited seats. Register on the portal by May 14th", urgent:true },
  { id:3, club:"Robotics Club", title:"Arduino Workshop - Beginners Welcome", date:"2026-05-10", content:"Free workshop this Sunday. Bring your laptops!", urgent:false },
  { id:4, club:"Photography Club", title:"Photo Walk to Old City", date:"2026-05-09", content:"Meeting at main gate, 7AM sharp. Bring your cameras!", urgent:false },
  { id:5, club:"CodeCraft", title:"Hackathon Team Formation", date:"2026-05-08", content:"Form teams of 3-4 for TechFest Hackathon. Deadline: May 14", urgent:true },
];

const DEFAULT_EXAMS = [
  { id:1, subject:"Data Structures & Algorithms", date:"2026-06-02", time:"09:30 AM", room:"Exam Hall A", type:"End Sem" },
  { id:2, subject:"Operating Systems", date:"2026-06-04", time:"09:30 AM", room:"Exam Hall B", type:"End Sem" },
  { id:3, subject:"Database Management Systems", date:"2026-06-06", time:"02:00 PM", room:"Exam Hall A", type:"End Sem" },
  { id:4, subject:"Computer Networks", date:"2026-06-09", time:"09:30 AM", room:"Exam Hall C", type:"End Sem" },
  { id:5, subject:"Mathematics III", date:"2026-06-11", time:"02:00 PM", room:"Exam Hall B", type:"End Sem" },
  { id:6, subject:"DSA Lab Practical", date:"2026-06-14", time:"10:00 AM", room:"Lab 101", type:"Practical" },
  { id:7, subject:"DBMS Lab Practical", date:"2026-06-15", time:"10:00 AM", room:"Lab 102", type:"Practical" },
];

const FACULTY_DATA = [
  { name:"Dr. Arun Kumar", dept:"CSE", subject:"Data Structures", email:"arun.kumar@college.edu", phone:"9876543210", cabin:"Block A, Room 205" },
  { name:"Prof. Meera Sharma", dept:"CSE", subject:"Operating Systems", email:"meera.sharma@college.edu", phone:"9876543211", cabin:"Block A, Room 210" },
  { name:"Dr. Venkat Reddy", dept:"CSE", subject:"DBMS", email:"venkat.reddy@college.edu", phone:"9876543212", cabin:"Block B, Room 102" },
  { name:"Dr. Rajesh Patel", dept:"CSE", subject:"Computer Networks", email:"rajesh.patel@college.edu", phone:"9876543213", cabin:"Block A, Room 215" },
  { name:"Prof. Suresh Iyer", dept:"Mathematics", subject:"Mathematics III", email:"suresh.iyer@college.edu", phone:"9876543214", cabin:"Block C, Room 301" },
  { name:"Ms. Anjali Verma", dept:"Humanities", subject:"Soft Skills", email:"anjali.verma@college.edu", phone:"9876543215", cabin:"Block D, Room 105" },
];

const ROOMS_DATA = [
  { name:"Room 201", block:"Block A", floor:"2nd", type:"Classroom", capacity:60 },
  { name:"Room 204", block:"Block A", floor:"2nd", type:"Classroom", capacity:60 },
  { name:"Room 301", block:"Block A", floor:"3rd", type:"Classroom", capacity:80 },
  { name:"Room 302", block:"Block B", floor:"3rd", type:"Classroom", capacity:60 },
  { name:"Room 305", block:"Block A", floor:"3rd", type:"Classroom", capacity:60 },
  { name:"Room 401", block:"Block D", floor:"4th", type:"Seminar Hall", capacity:120 },
  { name:"Lab 101", block:"Block B", floor:"1st", type:"Computer Lab", capacity:40 },
  { name:"Lab 102", block:"Block B", floor:"1st", type:"Computer Lab", capacity:40 },
  { name:"Lab 103", block:"Block B", floor:"1st", type:"Networking Lab", capacity:30 },
  { name:"Lab 201", block:"Block B", floor:"2nd", type:"Project Lab", capacity:30 },
  { name:"Main Auditorium", block:"Main Block", floor:"Ground", type:"Auditorium", capacity:500 },
];

const EMERGENCY_CONTACTS = [
  { name:"Campus Security", phone:"1800-XXX-0001", icon:"🛡️" },
  { name:"Medical Emergency", phone:"1800-XXX-0002", icon:"🏥" },
  { name:"Fire Department", phone:"101", icon:"🚒" },
  { name:"HOD - CSE Dept", phone:"9876500001", icon:"👨‍💼" },
  { name:"Student Helpline", phone:"1800-XXX-0005", icon:"📞" },
  { name:"Anti-Ragging Cell", phone:"1800-XXX-0006", icon:"⚖️" },
];

const CAMPUS_NOTICES = [
  { title:"Fee Payment Deadline Extended", date:"2026-05-10", content:"Last date for semester fee payment extended to May 20th.", priority:"high" },
  { title:"Library Timings Changed", date:"2026-05-09", content:"Library will remain open till 9 PM during exam period.", priority:"normal" },
  { title:"Bus Route #5 Cancelled", date:"2026-05-08", content:"Route #5 cancelled on May 15 due to road work. Use Route #3.", priority:"high" },
  { title:"Internship Fair - Register", date:"2026-05-07", content:"Annual internship fair on May 25th. Register on the portal.", priority:"normal" },
];

const NOTIFICATIONS = [
  { text:"📋 Internal marks uploaded for DSA", time:"2 hours ago", type:"info" },
  { text:"⚠️ Assignment due tomorrow: OS Process Scheduling", time:"5 hours ago", type:"warning" },
  { text:"✅ CN Lab Report graded: 8/10", time:"1 day ago", type:"success" },
  { text:"📢 IEEE Industry Visit registration closing soon", time:"1 day ago", type:"info" },
  { text:"🎉 You registered for TechFest Hackathon!", time:"2 days ago", type:"success" },
];
