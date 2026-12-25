import { Card, PageHeader } from "@/app/ui";

export function AboutPage() {
  return (
    <div>
      <PageHeader title="About typooo" subtitle="A focused typing tutor for building confident, accurate touch typing." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-semibold">What it is</h2>
          <p className="text-sm leading-relaxed text-muted">
            typooo helps you improve through typing practice, guided lessons, a 10-day plan, and visual finger guidance. Track your
            progress as accuracy and steady rhythm turn into speed.
          </p>
        </Card>
        <Card>
          <h2 className="mb-2 font-semibold">Why we made it</h2>
          <p className="text-sm leading-relaxed text-muted">
            Typing is a daily skill, but improving it takes deliberate practice. typooo makes that practice approachable and encourages
            sound technique before speed.
          </p>
        </Card>
        <Card className="md:col-span-2">
          <h2 className="mb-2 font-semibold">Your data stays yours</h2>
          <p className="text-sm leading-relaxed text-muted">
            Your typing, settings, progress, streaks, and statistics stay in this browser on this device; typooo does not send them
            anywhere. A backup leaves your device only if you choose to export and share it.
          </p>
        </Card>
      </div>
    </div>
  );
}
