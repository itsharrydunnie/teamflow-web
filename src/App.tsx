import MemberCard from "./components/MemberCard";
import Navbar from "./components/Navbar";
import type { Member } from "./types/types";

const members: Member[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Frontend Developer",
    email: "sarah@example.com",
  },
  {
    id: 2,
    name: "David Smith",
    role: "Backend Developer",
    email: "david@example.com",
  },
  {
    id: 3,
    name: "Michael Brown",
    role: "Product Designer",
    email: "michael@example.com",
  },
];

function App() {
  return (
    // Parent
    <>
      {/* <Navbar />

      <main className="mx-auto max-w-6xl p-6">
        <h2 className="text-3xl font-bold">Welcome to TeamFlow</h2>

        <p className="mt-2 text-gray-600"> Manage your team in one place.</p>
      </main>
      */}
      <Navbar />
      <main className="mx-auto max-w-6xl p-6">
        <h2 className="text-3xl font-bold">Team Members</h2>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {members.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      </main>
    </>
  );
}

export default App;
