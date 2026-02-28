import { useEffect, useState } from "react";
import { studentAPI, subjectAPI, attendanceAPI } from "./apiService";
import FacultyMenu from "./FacultyMenu";

function MarkAttendance() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [attendance, setAttendance] = useState({});
  const [selectAll, setSelectAll] = useState(false);

  const username = localStorage.getItem("username");

  // ===============================
  // Fetch Subjects
  // ===============================
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await subjectAPI.getAllSubjects();
        console.log("Subjects Response:", response.data);
        setSubjects(response.data);
      } catch (error) {
        console.error("Error fetching subjects:", error);
      }
    };

    fetchSubjects();
  }, []);

  // ===============================
  // Fetch Students
  // ===============================
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await studentAPI.getAllStudents();
        const data = response.data;

        setStudents(data);

        const initialAttendance = {};
        data.forEach((stu) => {
          initialAttendance[stu.id] = false;
        });

        setAttendance(initialAttendance);
      } catch (error) {
        console.error("Error fetching students:", error);
      }
    };

    fetchStudents();
  }, []);

  // ===============================
  // Select All Handler
  // ===============================
  const handleSelectAll = () => {
    const newStatus = !selectAll;
    const updatedAttendance = {};

    students.forEach((stu) => {
      updatedAttendance[stu.id] = newStatus;
    });

    setAttendance(updatedAttendance);
    setSelectAll(newStatus);
  };

  // ===============================
  // Individual Checkbox Handler
  // ===============================
  const handleCheckboxChange = (id) => {
    setAttendance((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // ===============================
  // Submit Attendance
  // ===============================
  const handleSubmit = async () => {
    if (!selectedSubject || !date || !time) {
      alert("Please fill all fields: Subject, Date, and Time.");
      return;
    }

    const selectedStudentIds = students
      .filter((stu) => attendance[stu.id])
      .map((stu) => stu.id);

    if (selectedStudentIds.length === 0) {
      alert("Please select at least one student.");
      return;
    }

    const payload = {
      username: username,
      subjectId: Number(selectedSubject),
      date: date,
      time: time,
      studentIds: selectedStudentIds, // ✅ Correct for backend
    };

    console.log("Sending Payload:", payload);

    try {
      await attendanceAPI.takeAttendance(payload);
      alert("Attendance marked successfully!");
    } catch (error) {
      console.error("Error marking attendance:", error);
      alert("Error while marking attendance");
    }
  };

  return (
    <>
      <FacultyMenu />

      <div className="p-6 max-w-5xl mx-auto">
        {/* Top Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <select
            className="border p-2 rounded w-full"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">Select Subject</option>
            {subjects.map((subj) => (
              <option key={subj.id} value={subj.id}>
                {subj.subjectName} {/* ✅ Make sure backend field is subjectName */}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="border p-2 rounded w-full"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <input
            type="time"
            className="border p-2 rounded w-full"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        {/* Students List */}
        <div className="border rounded p-4 shadow bg-white">
          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              checked={selectAll}
              onChange={handleSelectAll}
              className="mr-2"
            />
            <label className="font-semibold">
              Select / Deselect All
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {students.map((stu) => (
              <div
                key={stu.id}
                className="flex items-center border rounded p-2 hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={attendance[stu.id] || false}
                  onChange={() => handleCheckboxChange(stu.id)}
                  className="mr-2"
                />
                <span>
                  {stu.id} - {stu.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Submit Attendance
          </button>
        </div>
      </div>
    </>
  );
}

export default MarkAttendance;