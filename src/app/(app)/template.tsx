export default function AppTemplate({
  children,
}: {
  children: React.ReactNode
}) {
  return <div className="anim-fade-up flex flex-1 flex-col">{children}</div>
}
