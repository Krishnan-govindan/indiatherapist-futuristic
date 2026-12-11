import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  CalendarDays, Clock, DollarSign, Star, Users, Video, ArrowRight, AlertTriangle,
  CheckCircle2, TrendingUp, ChevronLeft, ChevronRight, Plus, X, ArrowLeft, Save, MessageSquare,
} from "lucide-react";
import { PageTitle, StatCard, DataTable, InfoRow, CardSection, type Column } from "@/components/kit";
import { Button, Badge, Card, Tabs, StatusIndicator, Avatar, Switch, Field, Input, Textarea, EmptyState, SegmentedControl, cn } from "@/components/ui";
import { useStore, selectTherapistAppointments } from "@/lib/store";
import { DEMO_THERAPIST, CLIENTS, PLATFORM_COMMISSION_PCT } from "@/lib/mockData";
import { therapistReviewData } from "@/lib/reviews";
import { formatMoney, formatDateInZone, formatTimeInZone, relativeTime } from "@/lib/utils";
import type { Appointment } from "@/lib/types";

const getClient = (id: string) => CLIENTS.find((c) => c.id === id);
const me = DEMO_THERAPIST;

export function Dashboard() {
  const navigate = useNavigate();
  const { currency, reviews } = useStore();
  const therapistAppointments = useStore(selectTherapistAppointments);
  const tz = me.timezone;
  const today = therapistAppointments.filter((a) => a.status === "upcoming" && formatDateInZone(a.startISO, tz) === formatDateInZone(new Date().toISOString(), tz));
  const upcoming = therapistAppointments.filter((a) => a.status === "upcoming");
  const myReviews = therapistReviewData(me, reviews).cards;
  const monthEarnings = therapistAppointments.filter((a) => a.status === "completed").reduce((s, a) => s + a.priceUSD * (1 - PLATFORM_COMMISSION_PCT / 100), 0);

  return (
    <div className="space-y-6">
      <PageTitle title={`Good day, ${me.displayName.split(" ").slice(-1)}`} subtitle="Here's your practice at a glance." actions={<Link to="/professional/availability"><Button variant="outline"><CalendarDays className="h-4 w-4" /> Manage availability</Button></Link>} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Today's sessions" value={today.length} icon={Video} tone="forest" />
        <StatCard label="Upcoming" value={upcoming.length} icon={CalendarDays} tone="sage" />
        <StatCard label="This month" value={formatMoney(monthEarnings, currency, { round: true })} delta={12} icon={DollarSign} tone="lavender" />
        <StatCard label="Rating" value={me.rating.toFixed(1)} hint={`${me.reviewCount} reviews`} icon={Star} tone="warning" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CardSection title="Today's schedule" action={<Link to="/professional/appointments" className="text-sm text-forest-600">All appointments</Link>}>
            {today.length === 0 ? (
              <EmptyState icon={CalendarDays} title="No sessions today" description="Enjoy the breather, or open up more availability." />
            ) : (
              <div className="space-y-2">
                {today.map((a) => {
                  const c = getClient(a.clientId);
                  return (
                    <div key={a.id} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-3">
                      <div className="text-center"><p className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">{formatTimeInZone(a.startISO, tz)}</p><p className="text-xs text-ink-muted">{a.durationMinutes}m</p></div>
                      <Avatar name={c?.displayName ?? "Client"} size={40} />
                      <div className="flex-1"><p className="text-sm font-medium">{c?.displayName ?? "Client"}</p><p className="text-xs text-ink-muted capitalize">{a.sessionType} session</p></div>
                      <Button size="sm"><Video className="h-4 w-4" /> Start</Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardSection>
        </div>

        <div className="space-y-6">
          <CardSection title="Action needed">
            <div className="space-y-2">
              <ActionItem icon={CheckCircle2} tone="success" label="Profile verified" done />
              <ActionItem icon={AlertTriangle} tone="warning" label="Add availability for next week" onClick={() => navigate("/professional/availability")} />
              <ActionItem icon={MessageSquare} tone="forest" label="2 unread messages" onClick={() => navigate("/professional/messages")} />
            </div>
          </CardSection>
          <CardSection title="Recent reviews" action={<Link to="/professional/reviews" className="text-sm text-forest-600">All</Link>}>
            <div className="space-y-3">
              {myReviews.slice(0, 2).map((r) => (
                <div key={r.id} className="rounded-xl border border-[color:var(--border)] p-3">
                  <div className="flex items-center gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn("h-3.5 w-3.5", i < r.overall ? "fill-warning text-warning" : "text-ink-faint")} />)}</div>
                  {r.text && <p className="mt-1.5 text-sm text-ink-muted">"{r.text}"</p>}
                  <p className="mt-1 text-xs text-ink-faint">{relativeTime(r.createdAt)}</p>
                </div>
              ))}
            </div>
          </CardSection>
        </div>
      </div>
    </div>
  );
}
function ActionItem({ icon: Icon, tone, label, done, onClick }: { icon: any; tone: string; label: string; done?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} disabled={done} className={cn("flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left text-sm", done ? "border-[color:var(--border)] opacity-70" : "border-[color:var(--border)] hover:border-forest/40")}>
      <Icon className={cn("h-4 w-4", tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-forest")} />
      <span className="flex-1">{label}</span>
      {!done && <ArrowRight className="h-3.5 w-3.5 text-ink-faint" />}
    </button>
  );
}

// --- Appointments (spec §24) -------------------------------------------------
export function Appointments() {
  const navigate = useNavigate();
  const therapistAppointments = useStore(selectTherapistAppointments);
  const [tab, setTab] = useState("upcoming");
  const tz = me.timezone;
  const rows = therapistAppointments.filter((a) => (tab === "upcoming" ? a.status === "upcoming" : tab === "completed" ? a.status === "completed" : a.status === "cancelled"));

  const columns: Column<Appointment>[] = [
    { key: "client", header: "Client", render: (a) => { const c = getClient(a.clientId); return <div className="flex items-center gap-2"><Avatar name={c?.displayName ?? "Client"} size={32} /><span className="text-sm font-medium">{c?.displayName ?? "Client"}</span></div>; } },
    { key: "when", header: "When", render: (a) => <span className="text-sm">{formatDateInZone(a.startISO, tz)}, {formatTimeInZone(a.startISO, tz)}</span> },
    { key: "type", header: "Type", hideOnMobile: true, render: (a) => <span className="text-sm capitalize">{a.sessionType} · {a.durationMinutes}m</span> },
    { key: "payment", header: "Payment", hideOnMobile: true, render: (a) => <StatusIndicator status={a.paymentStatus} /> },
    { key: "status", header: "Status", render: (a) => <StatusIndicator status={a.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageTitle title="Appointments" subtitle="Your sessions with clients." />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: "upcoming", label: "Upcoming", count: therapistAppointments.filter((a) => a.status === "upcoming").length },
        { value: "completed", label: "Completed", count: therapistAppointments.filter((a) => a.status === "completed").length },
        { value: "cancelled", label: "Cancelled", count: therapistAppointments.filter((a) => a.status === "cancelled").length },
      ]} />
      <Card className="p-0">
        <DataTable columns={columns} rows={rows} onRowClick={(a) => navigate(`/professional/appointments/${a.id}`)} empty={<EmptyState icon={CalendarDays} title={`No ${tab} appointments`} />} />
      </Card>
    </div>
  );
}

export function AppointmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pushToast } = useStore();
  const therapistAppointments = useStore(selectTherapistAppointments);
  const a = therapistAppointments.find((x) => x.id === id);
  const [notes, setNotes] = useState("");
  if (!a) return <div className="py-16 text-center text-ink-muted">Appointment not found.</div>;
  const c = getClient(a.clientId);
  const tz = me.timezone;
  return (
    <div className="mx-auto max-w-3xl">
      <button onClick={() => navigate("/professional/appointments")} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Appointments</button>
      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between"><h2 className="font-heading text-lg font-bold">Session details</h2><StatusIndicator status={a.status} /></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <InfoRow label="When">{formatDateInZone(a.startISO, tz)}, {formatTimeInZone(a.startISO, tz)}</InfoRow>
              <InfoRow label="Duration">{a.durationMinutes} minutes</InfoRow>
              <InfoRow label="Type">{a.sessionType}</InfoRow>
              <InfoRow label="Payment"><StatusIndicator status={a.paymentStatus} /></InfoRow>
            </div>
            {a.status === "upcoming" && <div className="mt-4 flex gap-2"><Button><Video className="h-4 w-4" /> Start session</Button><Button variant="outline">Reschedule</Button><Button variant="ghost">Cancel</Button></div>}
          </Card>
          <Card className="p-5">
            <h2 className="font-heading text-lg font-bold">Private session notes</h2>
            <p className="mt-1 text-xs text-ink-muted">Only you can see these. Never shared with the client or platform staff.</p>
            <Textarea className="mt-3" rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Clinical notes, follow-ups…" />
            <Button className="mt-3" size="sm" onClick={() => pushToast({ title: "Notes saved privately", variant: "success" })}><Save className="h-4 w-4" /> Save notes</Button>
          </Card>
        </div>
        <Card className="h-fit p-5">
          <div className="flex flex-col items-center text-center">
            <Avatar name={c?.displayName ?? "Client"} size={64} />
            <p className="mt-2 font-semibold">{c?.displayName ?? "Client"}</p>
            <p className="text-xs text-ink-muted">Client since {c ? formatDateInZone(c.joinedAt, tz) : "—"}</p>
          </div>
          <hr className="my-4 border-[color:var(--border)]" />
          <InfoRow label="Client timezone">{a.clientTimezone?.replace("_", " ") ?? "—"}</InfoRow>
          <InfoRow label="Sessions together">{therapistAppointments.filter((x) => x.clientId === a.clientId && x.status === "completed").length}</InfoRow>
          <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => navigate("/professional/messages")}><MessageSquare className="h-4 w-4" /> Message</Button>
        </Card>
      </div>
    </div>
  );
}

// --- Calendar (spec §24) -----------------------------------------------------
const HOURS = Array.from({ length: 13 }, (_, i) => i + 8); // 8:00–20:00
export function CalendarPage() {
  const therapistAppointments = useStore(selectTherapistAppointments);
  const [weekOffset, setWeekOffset] = useState(0);
  const start = new Date(); start.setDate(start.getDate() - start.getDay() + 1 + weekOffset * 7); start.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });

  return (
    <div className="space-y-5">
      <PageTitle title="Calendar" subtitle="Your week at a glance." actions={
        <div className="flex items-center gap-1">
          <Button size="icon" variant="outline" onClick={() => setWeekOffset(weekOffset - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setWeekOffset(0)}>Today</Button>
          <Button size="icon" variant="outline" onClick={() => setWeekOffset(weekOffset + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      } />
      <Card className="scroll-area overflow-x-auto p-0">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-8 border-b border-[color:var(--border)]">
            <div className="p-2" />
            {days.map((d, i) => <div key={i} className="p-2 text-center"><p className="text-xs text-ink-muted">{d.toLocaleDateString(undefined, { weekday: "short" })}</p><p className="font-heading font-bold">{d.getDate()}</p></div>)}
          </div>
          {HOURS.map((h) => (
            <div key={h} className="grid grid-cols-8 border-b border-[color:var(--border)]">
              <div className="p-2 text-right text-xs text-ink-faint">{h}:00</div>
              {days.map((d, di) => {
                const appt = therapistAppointments.find((a) => { const ad = new Date(a.startISO); return ad.toDateString() === d.toDateString() && ad.getHours() === h && a.status === "upcoming"; });
                const isWorkday = di < 4; // Mon–Thu demo availability
                return (
                  <div key={di} className={cn("min-h-[44px] border-l border-[color:var(--border)] p-1", isWorkday && h >= 10 && h < 18 ? "bg-sage-50/60 dark:bg-white/[0.02]" : "")}>
                    {appt && <div className="rounded-md bg-forest px-1.5 py-1 text-[11px] font-medium text-white">{getClient(appt.clientId)?.displayName.split(" ")[0] ?? "Client"}</div>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Card>
      <p className="text-xs text-ink-muted"><span className="mr-1 inline-block h-3 w-3 rounded bg-sage-200 align-middle" /> Available &nbsp; <span className="mx-1 inline-block h-3 w-3 rounded bg-forest align-middle" /> Booked</p>
    </div>
  );
}

// --- Availability (spec §8, §24) ---------------------------------------------
// Edits here flow into the client booking view via the shared store, so blocking
// a day or narrowing hours removes the matching client slots.
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weekdayToJsDay = (i: number) => (i + 1) % 7; // 0=Mon..6=Sun  ->  JS 1..6,0
export function Availability() {
  const { pushToast, therapistAvailability, setTherapistAvailability, toggleBlockedDate } = useStore();
  const av = therapistAvailability;
  const [enabled, setEnabled] = useState<boolean[]>(WEEKDAYS.map((_, i) => av.workdays.includes(weekdayToJsDay(i))));
  const hh = (n: number) => `${String(n).padStart(2, "0")}:00`;
  const [hours, setHours] = useState(WEEKDAYS.map(() => ({ from: hh(av.workStart), to: hh(av.workEnd) })));
  const [buffer, setBuffer] = useState(String(av.buffer));
  const [horizon, setHorizon] = useState(String(av.horizonDays));
  const [minNotice, setMinNotice] = useState(av.minNoticeHours === 1 ? "1h" : av.minNoticeHours === 24 ? "24h" : "2h");
  const [timeOff, setTimeOff] = useState("");

  const save = () => {
    const workdays = WEEKDAYS.map((_, i) => (enabled[i] ? weekdayToJsDay(i) : -1)).filter((x) => x >= 0);
    const firstOn = enabled.findIndex(Boolean);
    const from = firstOn >= 0 ? parseInt(hours[firstOn].from.split(":")[0], 10) : av.workStart;
    const to = firstOn >= 0 ? parseInt(hours[firstOn].to.split(":")[0], 10) : av.workEnd;
    setTherapistAvailability({
      workdays,
      workStart: from,
      workEnd: to,
      buffer: Number(buffer),
      horizonDays: Number(horizon) || 60,
      minNoticeHours: minNotice === "1h" ? 1 : minNotice === "24h" ? 24 : 2,
    });
    pushToast({ title: "Availability saved", description: "Your client booking view is updated.", variant: "success" });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="Availability" subtitle="Set your weekly hours and booking rules." actions={<Link to={`/therapists/${me.slug}`}><Button variant="outline"><CalendarDays className="h-4 w-4" /> Preview client availability</Button></Link>} />
      <Card className="p-5">
        <h2 className="mb-3 font-heading font-bold">Weekly hours</h2>
        <p className="mb-3 text-xs text-ink-muted">Configured in your scheduling timezone: {me.timezone.replace("_", " ")}.</p>
        <div className="space-y-2">
          {WEEKDAYS.map((d, i) => (
            <div key={d} className="flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-3">
              <Switch checked={enabled[i]} onChange={(v) => setEnabled(enabled.map((e, idx) => (idx === i ? v : e)))} />
              <span className="w-24 text-sm font-medium">{d}</span>
              {enabled[i] ? (
                <div className="flex flex-1 items-center gap-2">
                  <Input type="time" value={hours[i].from} onChange={(e) => setHours(hours.map((h, idx) => (idx === i ? { ...h, from: e.target.value } : h)))} className="flex-1" />
                  <span className="text-ink-muted">–</span>
                  <Input type="time" value={hours[i].to} onChange={(e) => setHours(hours.map((h, idx) => (idx === i ? { ...h, to: e.target.value } : h)))} className="flex-1" />
                </div>
              ) : <span className="flex-1 text-sm text-ink-faint">Unavailable</span>}
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-5">
        <h2 className="mb-3 font-heading font-bold">Booking rules</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Buffer between sessions"><SegmentedControl value={buffer} onChange={setBuffer} options={[{ value: "0", label: "None" }, { value: "15", label: "15m" }, { value: "30", label: "30m" }]} /></Field>
          <Field label="Booking horizon (days ahead)"><Input type="number" value={horizon} onChange={(e) => setHorizon(e.target.value)} /></Field>
        </div>
        <Field label="Minimum notice before a booking" className="mt-4"><SegmentedControl value={minNotice} onChange={setMinNotice} options={[{ value: "1h", label: "1 hour" }, { value: "2h", label: "2 hours" }, { value: "24h", label: "1 day" }]} /></Field>
      </Card>
      <Card className="p-5">
        <h2 className="mb-2 font-heading font-bold">Time off</h2>
        <p className="text-sm text-ink-muted">Block specific dates for holidays or breaks. Clients won't see any slots on blocked days.</p>
        <div className="mt-3 flex gap-2">
          <Input type="date" value={timeOff} onChange={(e) => setTimeOff(e.target.value)} className="flex-1" />
          <Button variant="outline" size="sm" disabled={!timeOff} onClick={() => { toggleBlockedDate(timeOff); setTimeOff(""); }}><Plus className="h-4 w-4" /> Block date</Button>
        </div>
        {av.blocked.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {av.blocked.map((d) => (
              <span key={d} className="inline-flex items-center gap-1 rounded-lg bg-sage-100 px-2 py-1 text-xs dark:bg-white/10">{d}<button onClick={() => toggleBlockedDate(d)} aria-label={`Unblock ${d}`}><X className="h-3 w-3" /></button></span>
            ))}
          </div>
        )}
      </Card>
      <div className="flex justify-end"><Button size="lg" onClick={save}><Save className="h-4 w-4" /> Save availability</Button></div>
    </div>
  );
}
