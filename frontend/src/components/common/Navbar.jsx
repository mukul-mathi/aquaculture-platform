export default function Navbar({ title }) {
  return (
    <div className="bg-white shadow px-6 py-4 mb-6 rounded-lg">
      <h2 className="text-2xl font-semibold text-gray-800">{title}</h2>
    </div>
  );
}
