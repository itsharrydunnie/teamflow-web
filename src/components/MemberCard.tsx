import type { Member } from "../types/types";

type MemberCardProps = {
  member: Member;
};

function MemberCard({ member }: MemberCardProps) {
  return (
    <div className="rounded-lg border bg-white p-5">
      <h3 className="text-lg font-semibold">{member.name}</h3>

      <p className="text-sm text-gray-500">{member.role}</p>

      <p className="mt-3 text-sm">{member.email}</p>
    </div>
  );
}

export default MemberCard;
