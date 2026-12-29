
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Target,
  Image,
  BookOpen,
  Settings,
  CalendarDays,
  Flame,
  Trash2,
  Bell,
} from "lucide-react";

function App() {
  // Navigation
  const [activePage, setActivePage] = useState("Dashboard");

  // Goals
  const [goals, setGoals] = useState(() => {
    const savedGoals = localStorage.getItem("myVisionGoals");
    return savedGoals ? JSON.parse(savedGoals) : [];
  });

  const [newGoal, setNewGoal] = useState("");
  const [category, setCategory] = useState("Career");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState("Medium");

  // Daily streak
  const today = new Date().toLocaleDateString("en-CA");

  const [completedDates, setCompletedDates] = useState(() => {
    const saved = localStorage.getItem("careerStreakDates");
    return saved ? JSON.parse(saved) : [];
  });

  const [reminderEnabled, setReminderEnabled] = useState(
    () => localStorage.getItem("careerReminderEnabled") === "true"
  );

  const [dailyTask, setDailyTask] = useState(
    () =>
      localStorage.getItem("dailyCareerTask") ||
      "Practise Java / Coding"
  );
  // Vision Board images
const [visionImages, setVisionImages] = useState(() => {
  const saved = localStorage.getItem("myVisionImages");
  return saved ? JSON.parse(saved) : [];
});
// My Notes
const [notes, setNotes] = useState(() => {
  const saved = localStorage.getItem("myVisionNotes");
  return saved ? JSON.parse(saved) : [];
});

const [noteTitle, setNoteTitle] = useState("");
const [noteContent, setNoteContent] = useState("");
// Daily Planner States
const [plannerTasks, setPlannerTasks] = useState(() => {
  const saved = localStorage.getItem("myVisionPlanner");
  return saved ? JSON.parse(saved) : [];
});

const [taskTitle, setTaskTitle] = useState("");
const [taskTime, setTaskTime] = useState("");
// User profile
const [userName, setUserName] = useState(
  () => localStorage.getItem("myVisionUserName") || ""
);

const [userEmail, setUserEmail] = useState(
  () => localStorage.getItem("myVisionUserEmail") || ""
);

const [theme, setTheme] = useState(
  () => localStorage.getItem("myVisionTheme") || "Dark"
);

  const isCompletedToday = completedDates.includes(today);

  // Weekly calendar (Monday to Sunday)
  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(
    monday.getDate() - ((monday.getDay() + 6) % 7)
  );

  const weekDates = weekDays.map((day, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    return {
      day,
      date: date.toLocaleDateString("en-CA"),
      number: date.getDate(),
    };
  });

  // Calculate current streak
  const completedSet = new Set(completedDates);

  let streak = 0;
  const checkDate = new Date();

  // If today is not completed, start checking from yesterday
  if (!isCompletedToday) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  checkDate.setHours(0, 0, 0, 0);

  while (true) {
    const dateKey = checkDate.toLocaleDateString("en-CA");

    if (!completedSet.has(dateKey)) break;

    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Goal statistics
  const completedGoals = goals.filter((goal) => goal.done).length;

  const progress =
    goals.length === 0
      ? 0
      : Math.round((completedGoals / goals.length) * 100);

  // Save goals
  useEffect(() => {
    localStorage.setItem("myVisionGoals", JSON.stringify(goals));
  }, [goals]);

  // Save streak history
  useEffect(() => {
    localStorage.setItem(
      "careerStreakDates",
      JSON.stringify(completedDates)
    );
  }, [completedDates]);

  // Save reminder preference
  useEffect(() => {
    localStorage.setItem(
      "careerReminderEnabled",
      String(reminderEnabled)
    );
  }, [reminderEnabled]);

  // Save daily task
  useEffect(() => {
    localStorage.setItem("dailyCareerTask", dailyTask);
  }, [dailyTask]);
  // Save Vision Board images
useEffect(() => {
  try {
    localStorage.setItem(
      "myVisionImages",
      JSON.stringify(visionImages)
    );
  } catch (error) {
    alert("Storage is full. Please remove some images.");
  }
}, [visionImages]);
// Save notes
useEffect(() => {
  localStorage.setItem(
    "myVisionNotes",
    JSON.stringify(notes)
  );
}, [notes]);
// Save Daily Planner Tasks
useEffect(() => {
  localStorage.setItem(
    "myVisionPlanner",
    JSON.stringify(plannerTasks)
  );
}, [plannerTasks]);
// Save profile settings
useEffect(() => {
  localStorage.setItem("myVisionUserName", userName);
  localStorage.setItem("myVisionUserEmail", userEmail);
  localStorage.setItem("myVisionTheme", theme);
}, [userName, userEmail, theme]);

  // 9 PM reminder
  // Works while the app is open
  useEffect(() => {
    if (!reminderEnabled) return;

    const checkReminder = () => {
      const now = new Date();
      const currentDate = now.toLocaleDateString("en-CA");

      if (
        now.getHours() === 21 &&
        now.getMinutes() === 0 &&
        !completedDates.includes(currentDate) &&
        localStorage.getItem("lastCareerReminder") !== currentDate
      ) {
        const message = `You haven't completed: ${dailyTask}. Complete it now and keep your streak alive!`;

        if (
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          new Notification("MY VISION - Career Reminder", {
            body: message,
          });
        } else {
          alert(message);
        }

        localStorage.setItem("lastCareerReminder", currentDate);
      }
    };
    

    const timer = setInterval(checkReminder, 30000);

    return () => clearInterval(timer);
  }, [reminderEnabled, completedDates, dailyTask]);

  // Navigation menu
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Goals", icon: Target },
    { name: "Vision Board", icon: Image },
    { name: "My Notes", icon: BookOpen },
    { name: "Settings", icon: Settings },
  ];

  // Add goal
  // Upload Vision Board image
const uploadVisionImage = (event) => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image file.");
    return;
  }

  if (file.size > 1024 * 1024) {
    alert("Please select an image smaller than 1 MB.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const newImage = {
      id: Date.now(),
      name: file.name,
      src: reader.result,
    };

    setVisionImages((previous) => [
      ...previous,
      newImage,
    ]);
  };

  reader.readAsDataURL(file);
  event.target.value = "";
};
// Add a new note
const addNote = () => {
  // Add Daily Planner Task
const addPlannerTask = () => {
  if (!taskTitle.trim() || !taskTime) {
    alert("Please enter a task and select a time.");
    return;
  }

  const newTask = {
    id: Date.now(),
    title: taskTitle.trim(),
    time: taskTime,
    completed: false,
  };

  setPlannerTasks((previous) => [...previous, newTask]);

  setTaskTitle("");
  setTaskTime("");
};
  if (!noteTitle.trim() || !noteContent.trim()) {
    alert("Please enter both title and description.");
    return;
  }

  const newNote = {
    id: Date.now(),
    title: noteTitle.trim(),
    content: noteContent.trim(),
    date: new Date().toLocaleDateString(),
  };

  setNotes((previous) => [newNote, ...previous]);

  setNoteTitle("");
  setNoteContent("");
};
// Reset application data
const resetAppData = () => {
  const confirmed = window.confirm(
    "Are you sure? This will permanently delete your goals, notes, images and streak history from this browser."
  );

  if (!confirmed) return;

  const keys = [
    "myVisionGoals",
    "myVisionNotes",
    "myVisionImages",
    "careerStreakDates",
    "careerReminderEnabled",
    "dailyCareerTask",
    "myVisionName",
    "myVisionDescription",
    "myVisionTheme",
    "lastCareerReminder",
  ];

  keys.forEach((key) => localStorage.removeItem(key));

  window.location.reload();
};

  const addGoal = () => {
    if (!newGoal.trim()) {
      alert("Please enter a goal!");
      return;
    }

    setGoals([
      ...goals,
      {
        id: Date.now(),
        title: newGoal.trim(),
        category,
        deadline,
        priority,
        done: false,
      },
    ]);

    setNewGoal("");
    setDeadline("");
    setCategory("Career");
    setPriority("Medium");
  };

  // Enable browser notifications
  const enableReminder = async () => {
    if (!("Notification" in window)) {
      alert("Your browser does not support notifications.");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setReminderEnabled(true);
      alert("9 PM reminder enabled!");
    } else {
      alert("Please allow notifications in your browser settings.");
    }
  };

  // Mark today's challenge completed
  const completeToday = () => {
    if (isCompletedToday) return;

    setCompletedDates([...completedDates, today]);
  };

  return (
    <div className="min-h-screen bg-[#09090f] text-white flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#11111b] p-6 border-b md:border-b-0 md:border-r border-white/10">

        <h1 className="text-2xl font-bold text-violet-400 mb-8">
          MY VISION.
        </h1>

        <nav className="flex flex-wrap md:flex-col gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => setActivePage(item.name)}
                className={`flex items-center gap-2 p-3 rounded-xl text-left ${
                  activePage === item.name
                    ? "bg-violet-600 text-white"
                    : "text-gray-400 hover:bg-white/10"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-5 md:p-8">

        <h2 className="text-3xl font-bold">
          {activePage}
        </h2>

        <p className="text-gray-400 mt-2">
          Your life. Your goals. Your future.
        </p>

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5">

              <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">
                <p className="text-gray-400">Total Goals</p>
                <h3 className="text-3xl font-bold mt-3">
                  {goals.length}
                </h3>
              </div>

              <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">
                <p className="text-gray-400">Completed Goals</p>
                <h3 className="text-3xl font-bold mt-3">
                  {completedGoals}
                </h3>
              </div>

              <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">
                <p className="text-gray-400">Current Progress</p>
                <h3 className="text-3xl font-bold mt-3">
                  {progress}%
                </h3>

                <div className="w-full bg-gray-700 rounded-full h-2 mt-4">
                  <div
                    className="bg-violet-500 h-2 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

            </div>

            <div className="mt-8 bg-[#171722] p-8 rounded-2xl border border-white/10">
              <h3 className="text-xl font-semibold">
                Welcome to your vision!
              </h3>

              <p className="text-gray-400 mt-3">
                Start building the future you dream of.
              </p>
            </div>
          </>
        )}

        {/* My Goals */}
        {activePage === "My Goals" && (
          <>
            {/* Daily Career Streak */}
            <div className="mt-8 mb-8 bg-[#171722] p-6 rounded-2xl border border-violet-500/30">

              <div className="flex justify-between items-center gap-3">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Flame className="text-orange-400" />
                  Daily Career Streak
                </h3>

                <span className="text-orange-400 font-bold text-lg">
                  {streak} Days
                </span>
              </div>

              {/* Daily challenge */}
              <div className="mt-5">
                <label className="text-gray-400 text-sm">
                  Your Daily Challenge
                </label>

                <input
                  value={dailyTask}
                  onChange={(e) => setDailyTask(e.target.value)}
                  placeholder="Enter today's challenge..."
                  className="w-full mt-2 p-3 rounded-lg bg-[#09090f] border border-white/10 outline-none"
                />
              </div>

              {/* Complete challenge */}
              <button
                disabled={isCompletedToday}
                onClick={completeToday}
                className={`mt-5 w-full p-3 rounded-xl font-semibold ${
                  isCompletedToday
                    ? "bg-green-600 cursor-not-allowed"
                    : "bg-violet-600 hover:bg-violet-500"
                }`}
              >
                {isCompletedToday
                  ? "✓ Completed Today"
                  : "Mark Today's Task Completed"}
              </button>

              <p className="text-gray-400 text-sm mt-4">
                {isCompletedToday
                  ? "Excellent! Keep your streak alive tomorrow."
                  : "Complete your daily career task before 9 PM."}
              </p>

              {/* Reminder */}
              <button
                onClick={enableReminder}
                className="mt-4 w-full p-3 rounded-xl border border-white/20 text-gray-300 hover:bg-white/5 flex items-center justify-center gap-2"
              >
                <Bell size={18} />

                {reminderEnabled
                  ? "9 PM Reminder Enabled"
                  : "Enable 9 PM Reminder"}
              </button>

            </div>

            {/* Weekly Streak Calendar */}
            <div className="mb-8 bg-[#171722] p-6 rounded-2xl border border-white/10">

              <h3 className="text-xl font-bold mb-2">
                Weekly Activity
              </h3>

              <p className="text-gray-400 text-sm mb-6">
                Your daily career challenge progress
              </p>

              <div className="grid grid-cols-7 gap-2">

                {weekDates.map((item) => {
                  const completed = completedDates.includes(item.date);
                  const isToday = item.date === today;

                  return (
                    <div
                      key={item.date}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="text-xs text-gray-400">
                        {item.day}
                      </span>

                      <div
                        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-sm font-semibold ${
                          completed
                            ? "bg-green-600 text-white"
                            : isToday
                            ? "border-2 border-violet-500 text-white"
                            : "bg-white/5 text-gray-400"
                        }`}
                      >
                        {completed ? "✓" : item.number}
                      </div>

                      <span className="text-[10px] text-gray-500">
                        {completed
                          ? "Done"
                          : isToday
                          ? "Today"
                          : " "}
                      </span>
                    </div>
                  );
                })}

              </div>

              <div className="flex flex-wrap gap-4 mt-6 text-xs text-gray-400">
                <span>🟢 Completed</span>
                <span>🟣 Today</span>
                <span>⚪ Pending</span>
              </div>

            </div>

            {/* Add New Goal */}
            <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">

              <h3 className="text-xl font-semibold mb-5">
                Add a New Goal
              </h3>

              <div className="space-y-3">

                <input
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  placeholder="Enter your goal..."
                  className="w-full p-3 rounded-lg bg-[#09090f] border border-white/10 outline-none"
                />

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#09090f] border border-white/10"
                >
                  <option>Career</option>
                  <option>Education</option>
                  <option>Fitness</option>
                  <option>Personal</option>
                  <option>Finance</option>
                </select>

                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#09090f] border border-white/10"
                />

                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#09090f] border border-white/10"
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>

                <button
                  onClick={addGoal}
                  className="w-full bg-violet-600 hover:bg-violet-500 p-3 rounded-lg font-semibold"
                >
                  + Add Goal
                </button>

              </div>
            </div>

            {/* Goal List */}
            <div className="mt-8 space-y-3">

              <h3 className="text-xl font-semibold mb-4">
                Your Goals ({goals.length})
              </h3>

              {goals.length === 0 && (
                <p className="text-gray-500">
                  No goals yet. Add your first goal above!
                </p>
              )}

              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 bg-[#171722] p-4 rounded-xl border border-white/10"
                >
                  <input
                    type="checkbox"
                    checked={goal.done}
                    onChange={() => {
                      setGoals(
                        goals.map((g) =>
                          g.id === goal.id
                            ? { ...g, done: !g.done }
                            : g
                        )
                      );
                    }}
                    className="w-5 h-5 accent-violet-500"
                  />

                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-semibold ${
                        goal.done
                          ? "line-through text-gray-500"
                          : ""
                      }`}
                    >
                      {goal.title}
                    </p>

                    <div className="text-sm text-gray-400 mt-2 space-y-1">
                      <p>Category: {goal.category || "Not set"}</p>
                      <p>Deadline: {goal.deadline || "Not set"}</p>
                      <p>Priority: {goal.priority || "Medium"}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setGoals(
                        goals.filter((g) => g.id !== goal.id)
                      );
                    }}
                    className="text-red-400 hover:text-red-300 flex items-center gap-2"
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>

                </div>
              ))}

            </div>
          </>
        )}

        
{/* Vision Board */}
{activePage === "Vision Board" && (
  <div className="mt-8">

    {/* Upload Section */}
    <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">

      <div className="flex items-center gap-3 mb-4">
        <Image size={30} className="text-violet-400" />

        <div>
          <h3 className="text-xl font-semibold">
            My Vision Board
          </h3>

          <p className="text-gray-400 text-sm">
            Visualise your dreams and make them happen.
          </p>
        </div>
      </div>

      <label className="block cursor-pointer bg-violet-600 hover:bg-violet-500 text-center p-3 rounded-xl font-semibold">
        + Upload Inspiration Image

        <input
          type="file"
          accept="image/*"
          onChange={uploadVisionImage}
          className="hidden"
        />
      </label>

      <p className="text-gray-500 text-xs mt-3">
        Maximum image size: 1 MB per image.
      </p>

    </div>

    {/* Image Gallery */}
    <div className="mt-8">

      <h3 className="text-xl font-semibold mb-5">
        My Dreams ({visionImages.length})
      </h3>

      {visionImages.length === 0 && (
        <div className="bg-[#171722] p-10 rounded-2xl text-center border border-white/10">

          <Image
            size={45}
            className="text-gray-500 mx-auto mb-4"
          />

          <p className="text-gray-400">
            Your vision board is empty.
          </p>

          <p className="text-gray-500 text-sm mt-2">
            Upload your first inspiration picture!
          </p>

        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        {visionImages.map((image) => (
          <div
            key={image.id}
            className="bg-[#171722] rounded-2xl overflow-hidden border border-white/10"
          >

            <img
              src={image.src}
              alt={image.name}
              className="w-full h-56 object-cover"
            />

            <div className="p-4 flex items-center justify-between gap-3">

              <p className="text-sm font-medium truncate">
                {image.name}
              </p>

              <button
                onClick={() => {
                  setVisionImages((previous) =>
                    previous.filter(
                      (item) => item.id !== image.id
                    )
                  );
                }}
                className="text-red-400 hover:text-red-300 flex items-center gap-1"
              >
                <Trash2 size={17} />
                Delete
              </button>

            </div>

          </div>
        ))}

      </div>

    </div>

  </div>
)}


        
{/* My Notes */}
{activePage === "My Notes" && (
  
  <div className="mt-8">

    {/* Create Note */}
    <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">

      <div className="flex items-center gap-3 mb-5">
        <BookOpen size={30} className="text-violet-400" />

        <h3 className="text-xl font-semibold">
          Create a New Note
        </h3>
        <button
  onClick={() => setActivePage("My Notes")}
  className="..."
>
  <BookOpen size={20} />
  My Notes
</button>
      </div>

      <input
        type="text"
        value={noteTitle}
        onChange={(e) => setNoteTitle(e.target.value)}
        placeholder="Enter note title..."
        className="w-full p-3 mb-4 rounded-lg bg-[#09090f] border border-white/10 outline-none"
      />

      <textarea
        value={noteContent}
        onChange={(e) => setNoteContent(e.target.value)}
        placeholder="Write your thoughts, plans or ideas..."
        rows="5"
        className="w-full p-3 rounded-lg bg-[#09090f] border border-white/10 outline-none resize-y"
      />

      <button
        onClick={addNote}
        className="w-full mt-4 bg-violet-600 hover:bg-violet-500 p-3 rounded-lg font-semibold"
      >
        + Save Note
      </button>

    </div>

    {/* Saved Notes */}
    <div className="mt-8">

      <h3 className="text-xl font-semibold mb-5">
        My Saved Notes ({notes.length})
      </h3>

      {notes.length === 0 && (
        <div className="bg-[#171722] p-8 rounded-2xl text-center border border-white/10">
          <BookOpen
            size={40}
            className="text-gray-500 mx-auto mb-3"
          />

          <p className="text-gray-400">
            No notes saved yet.
          </p>

          <p className="text-gray-500 text-sm mt-2">
            Create your first note above!
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {notes.map((note) => (
          <div
            key={note.id}
            className="bg-[#171722] p-5 rounded-2xl border border-white/10"
          >

            <div className="flex justify-between items-start gap-3">

              <h4 className="text-lg font-semibold break-words">
                {note.title}
              </h4>

              <button
                onClick={() => {
                  setNotes((previous) =>
                    previous.filter(
                      (item) => item.id !== note.id
                    )
                  );
                }}
                className="text-red-400 hover:text-red-300"
                title="Delete note"
              >
                <Trash2 size={19} />
              </button>

            </div>

            <p className="text-gray-300 mt-4 whitespace-pre-wrap break-words">
              {note.content}
            </p>

            <p className="text-gray-500 text-xs mt-5">
              Created: {note.date}
            </p>

          </div>
        ))}

      </div>

    </div>

  </div>
)}


        
{/* Settings */}
{activePage === "Settings" && (
  <div className="mt-8 space-y-6">

    {/* Profile Settings */}
    <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">

      <h3 className="text-xl font-semibold mb-5">
        Profile Information
      </h3>

      <div className="space-y-4">

        <div>
          <label className="text-gray-400 text-sm">
            Your Name
          </label>

          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter your name"
            className="w-full mt-2 p-3 rounded-lg bg-[#09090f] border border-white/10 outline-none"
          />
        </div>

        <div>
          <label className="text-gray-400 text-sm">
            Email Address
          </label>

          <input
            type="email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full mt-2 p-3 rounded-lg bg-[#09090f] border border-white/10 outline-none"
          />
        </div>

      </div>

    </div>

    {/* Appearance Settings */}
    <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">

      <h3 className="text-xl font-semibold mb-5">
        Appearance
      </h3>

      <label className="text-gray-400 text-sm">
        Select Theme
      </label>

      <select
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        className="w-full mt-2 p-3 rounded-lg bg-[#09090f] border border-white/10"
      >
        <option value="Dark">Dark Theme</option>
        <option value="Light">Light Theme (preference saved only)</option>
      </select>

      <p className="text-gray-500 text-xs mt-3">
        Actual light theme styling will be added in a later step.
      </p>

    </div>

    {/* Application Information */}
    <div className="bg-[#171722] p-6 rounded-2xl border border-white/10">

      <h3 className="text-xl font-semibold mb-4">
        Application Information
      </h3>

      <div className="space-y-3 text-gray-400 text-sm">

        <p>Application: MY VISION</p>
        <p>Version: 1.0.0</p>
        <p>Storage: Browser Local Storage</p>
        <p>Purpose: Personal Goals and Productivity</p>

      </div>

    </div>

    {/* Save Confirmation */}
    <div className="bg-[#171722] p-5 rounded-2xl border border-green-500/20">

      <p className="text-green-400 font-semibold">
        ✓ Settings are saved automatically.
      </p>

      <p className="text-gray-400 text-sm mt-2">
        Your profile information and theme preference are stored in this browser.
      </p>

    </div>

  </div>
)}
<footer className="mt-12 border-t border-white/10 py-6 text-center">
  <p className="text-gray-400 text-sm">
    © {new Date().getFullYear()} MY VISION. All rights reserved.
  </p>

  <p className="text-gray-500 text-xs mt-2">
    Your dreams. Your goals. Your journey.
  </p>

  <p className="text-gray-600 text-xs mt-2">
    Version 1.0.0
  </p>
</footer>
 </main>
    </div>
  );
}



export default App;
