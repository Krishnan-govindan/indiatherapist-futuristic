import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Video as VideoIcon, CalendarClock, ArrowLeft, Mic, MicOff, VideoOff, Volume2, Maximize, PhoneOff,
  MessageSquare, Wifi, WifiOff, AlertTriangle, Camera, ShieldCheck, Clock, RefreshCw, Star,
  CheckCircle2, Send, Users, Loader2, Download,
} from "lucide-react";
import { Button, Badge, Card, Tabs, StatusIndicator, EmptyState, Avatar, Field, Textarea, ConfirmDialog, RadioGroup, Checkbox, cn } from "@/components/ui";
import { getTherapist } from "@/lib/mockData";
import { useStore, ACTIVE_THERAPIST_ID } from "@/lib/store";
import { formatDateInZone, formatTimeInZone, formatDateTimeInZone, countdown, tzAbbrev, localCalendarDate, groupSlotsByLocalDate } from "@/lib/utils";
import { timezoneLabel } from "@/lib/timezones";
import { getSlots, nextAvailableDates } from "@/lib/services";
import type { Appointment, AppointmentSlot, Review } from "@/lib/types";

function statusLabel(a: Appointment): string {
  return a.status.replace(/_/g, " ");
}

function ApptCard({ a }: { a: Appointment }) {
  const navigate = useNavigate();
  const { timezone } = useStore();
  const t = getTherapist(a.therapistId);
  if (!t) return null;
  const tz = timezone;
  const joinable = a.status === "upcoming" && new Date(a.startISO).getTime() - Date.now() < 15 * 60000;
  const rebookQuery = `/client/booking?t=${a.therapistId}&type=${a.sessionType}&dur=${a.durationMinutes}`;
  return (
    <Card className="p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar src={t.photoUrl} name={t.displayName} size={56} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-heading font-bold">{t.displayName}</p>
            <StatusIndicator status={a.status} label={statusLabel(a)} />
            <StatusIndicator status={a.paymentStatus} />
          </div>
          <p className="mt-1 text-sm text-ink-muted"><CalendarClock className="mr-1 inline h-3.5 w-3.5" />{formatDateInZone(a.startISO, tz)} · {formatTimeInZone(a.startISO, tz)} {tzAbbrev(tz)} · {a.durationMinutes}m {a.sessionType}</p>
          <p className="text-xs text-ink-faint">{timezoneLabel(tz)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {joinable && <Button size="sm" onClick={() => navigate(`/client/sessions/${a.id}/waiting-room`)}><VideoIcon className="h-4 w-4" /> Join</Button>}
          {a.status === "upcoming" && (
            <>
              <Button size="sm" variant="outline" onClick={() => navigate(`/client/sessions/${a.id}/reschedule`)}>Reschedule</Button>
              <Button size="sm" variant="ghost" onClick={() => navigate(`/client/sessions/${a.id}/cancel`)}>Cancel</Button>
            </>
          )}
          {a.status === "completed" && !a.reviewId && <Button size="sm" variant="outline" onClick={() => navigate(`/client/sessions/${a.id}/review`)}><Star className="h-4 w-4" /> Review</Button>}
          {(a.status === "completed" || a.status === "cancelled") && <Button size="sm" variant="outline" onClick={() => navigate(rebookQuery)}><RefreshCw className="h-4 w-4" /> Rebook</Button>}
          <Button size="sm" variant="ghost" onClick={() => navigate(`/client/sessions/${a.id}`)}>Details</Button>
        </div>
      </div>
    </Card>
  );
}

export function Sessions() {
  const { appointments, client } = useStore();
  const mine = appointments.filter((a) => a.clientId === client.id); // client sees only their own (spec §20)
  const [tab, setTab] = useState("upcoming");
  const byStatus = {
    upcoming: mine.filter((a) => a.status === "upcoming"),
    completed: mine.filter((a) => a.status === "completed"),
    cancelled: mine.filter((a) => a.status === "cancelled"),
    rescheduled: mine.filter((a) => a.status === "rescheduled"),
  };
  const list = (byStatus as any)[tab] as Appointment[];
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-1 font-heading text-2xl font-bold">My sessions</h1>
      <p className="mb-5 text-ink-muted">Manage your upcoming and past appointments.</p>
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: "upcoming", label: "Upcoming", count: byStatus.upcoming.length },
        { value: "completed", label: "Completed", count: byStatus.completed.length },
        { value: "cancelled", label: "Cancelled", count: byStatus.cancelled.length },
        { value: "rescheduled", label: "Rescheduled", count: byStatus.rescheduled.length },
      ]} />
      <div className="mt-5 space-y-3">
        {list.length === 0 ? <EmptyState icon={CalendarClock} title={`No ${tab} sessions`} description="When you have sessions here, they'll show up with quick actions." /> : list.sort((a, b) => +new Date(a.startISO) - +new Date(b.startISO)).map((a) => <ApptCard key={a.id} a={a} />)}
      </div>
    </div>
  );
}

function useAppt(id?: string) {
  const { appointments } = useStore();
  return appointments.find((a) => a.id === id);
}

export function SessionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const a = useAppt(id);
  const { client, timezone } = useStore();
  const t = a ? getTherapist(a.therapistId) : null;
  // A client may only open their own appointment (spec §20)
  if (!a || !t || a.clientId !== client.id) return <div className="py-16 text-center text-ink-muted">Session not found.</div>;
  const tz = timezone;
  const joinable = a.status === "upcoming" && new Date(a.startISO).getTime() - Date.now() < 15 * 60000;
  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/client/sessions" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All sessions</Link>
      <Card className="mt-4 p-6">
        <div className="flex items-center gap-4">
          <Avatar src={t.photoUrl} name={t.displayName} size={64} />
          <div><p className="font-heading text-lg font-bold">{t.displayName}</p><p className="text-sm text-ink-muted">{t.title}</p></div>
          <div className="ml-auto"><StatusIndicator status={a.status} label={statusLabel(a)} /></div>
        </div>
        <hr className="my-5 border-[color:var(--border)]" />
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <Detail label="Date & time">{formatDateTimeInZone(a.startISO, tz)} ({tzAbbrev(tz)})</Detail>
          <Detail label="Timezone">{timezoneLabel(tz)}</Detail>
          <Detail label="Duration">{a.durationMinutes} minutes</Detail>
          <Detail label="Type">{a.sessionType} (video)</Detail>
          <Detail label="Payment"><StatusIndicator status={a.paymentStatus} /></Detail>
          <Detail label="Booked">{formatDateInZone(a.createdAt, tz)}</Detail>
        </div>
        {a.intakeSummary && <div className="mt-4 rounded-xl bg-sage-50 p-3 text-sm dark:bg-white/5"><p className="font-medium">Your note</p><p className="text-ink-muted">{a.intakeSummary}</p></div>}
        <div className="mt-6 flex flex-wrap gap-2">
          {joinable && <Button onClick={() => navigate(`/client/sessions/${a.id}/waiting-room`)}><VideoIcon className="h-4 w-4" /> Join session</Button>}
          {a.status === "upcoming" && <><Button variant="outline" onClick={() => navigate(`/client/sessions/${a.id}/reschedule`)}>Reschedule</Button><Button variant="ghost" onClick={() => navigate(`/client/sessions/${a.id}/cancel`)}>Cancel</Button></>}
          {a.status === "completed" && !a.reviewId && <Button variant="outline" onClick={() => navigate(`/client/sessions/${a.id}/review`)}><Star className="h-4 w-4" /> Leave a review</Button>}
          {(a.status === "completed" || a.status === "cancelled") && <Button variant="outline" onClick={() => navigate(`/client/booking?t=${a.therapistId}&type=${a.sessionType}&dur=${a.durationMinutes}`)}><RefreshCw className="h-4 w-4" /> Rebook</Button>}
        </div>
      </Card>
    </div>
  );
}
function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><p className="text-xs text-ink-muted">{label}</p><p className="mt-0.5 font-medium capitalize">{children}</p></div>;
}

export function Reschedule() {
  const { id } = useParams();
  const navigate = useNavigate();
  const a = useAppt(id);
  const { client, timezone, rescheduleAppointment, therapistAvailability } = useStore();
  const t = a ? getTherapist(a.therapistId) : null;
  const [allSlots, setAllSlots] = useState<AppointmentSlot[]>([]);
  const [dateKey, setDateKey] = useState("");
  const [selected, setSelected] = useState("");
  const therapistDates = t ? nextAvailableDates(t.id, 14) : [];
  useEffect(() => {
    if (!t) return;
    const override = t.id === ACTIVE_THERAPIST_ID ? therapistAvailability : undefined;
    Promise.all(therapistDates.map((d) => getSlots(t!.id, d, a!.durationMinutes, [], override))).then((arr) => setAllSlots(arr.flat()));
  }, [t?.id, therapistAvailability]);
  const groups = groupSlotsByLocalDate(allSlots, timezone);
  useEffect(() => { if (groups.length && !groups.some((g) => g.dateKey === dateKey)) setDateKey(groups[0].dateKey); }, [allSlots, timezone]);
  if (!a || !t || a.clientId !== client.id) return <div className="py-16 text-center text-ink-muted">Session not found.</div>;
  const tz = timezone;
  const current = groups.find((g) => g.dateKey === dateKey);
  return (
    <div className="mx-auto max-w-2xl">
      <Link to={`/client/sessions/${a.id}`} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back</Link>
      <h1 className="mt-3 font-heading text-2xl font-bold">Reschedule session</h1>
      <Card className="mt-4 p-5">
        <p className="text-sm text-ink-muted">Current: <strong className="text-ink dark:text-sage-50">{formatDateTimeInZone(a.startISO, tz)} ({tzAbbrev(tz)})</strong> with {t.displayName}</p>
        <div className="mt-3 rounded-xl bg-sage-50 p-3 text-xs text-ink-muted dark:bg-white/5"><ShieldCheck className="mr-1 inline h-3.5 w-3.5" /> Free to reschedule up to 24h before. No price difference for the same duration. Times shown in {timezoneLabel(tz)}.</div>
      </Card>
      <Card className="mt-4 p-5">
        <p className="mb-2 text-sm font-medium">Pick a new time</p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {groups.map((g) => <button key={g.dateKey} onClick={() => setDateKey(g.dateKey)} className={cn("shrink-0 rounded-xl border px-3 py-2 text-sm", dateKey === g.dateKey ? "border-forest bg-forest text-white" : "border-[color:var(--border)]")}>{new Date(g.dateKey + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" })}</button>)}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {current?.slots.filter((s) => s.available).map((s) => <button key={s.startISO} onClick={() => setSelected(s.startISO)} className={cn("rounded-xl border px-2 py-2.5 text-sm font-medium", selected === s.startISO ? "border-forest bg-forest text-white" : "border-[color:var(--border)]")}>{formatTimeInZone(s.startISO, tz)}</button>)}
        </div>
        <Button className="mt-5 w-full" disabled={!selected} onClick={() => { rescheduleAppointment(a.id, selected); navigate(`/client/sessions/${a.id}`); }}>Confirm reschedule</Button>
      </Card>
    </div>
  );
}

export function Cancel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const a = useAppt(id);
  const { cancelAppointment } = useStore();
  const t = a ? getTherapist(a.therapistId) : null;
  const [reason, setReason] = useState("");
  if (!a || !t) return <div className="py-16 text-center text-ink-muted">Session not found.</div>;
  const hoursUntil = (new Date(a.startISO).getTime() - Date.now()) / 3600000;
  const fullRefund = hoursUntil >= 24;
  return (
    <div className="mx-auto max-w-xl">
      <Link to={`/client/sessions/${a.id}`} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back</Link>
      <h1 className="mt-3 font-heading text-2xl font-bold">Cancel session</h1>
      <Card className="mt-4 p-5">
        <p className="text-sm">Session with <strong>{t.displayName}</strong></p>
        <div className={cn("mt-3 rounded-xl p-4 text-sm", fullRefund ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>
          <p className="font-medium">{fullRefund ? "Eligible for a full refund" : "Within 24 hours — partial refund or session credit"}</p>
          <p className="mt-1 opacity-90">{fullRefund ? "You're cancelling more than 24h before the session." : "Per the cancellation policy, late cancellations may incur a fee."}</p>
        </div>
        <Field label="Reason for cancelling (optional)" className="mt-4"><Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Let us know if you'd like…" /></Field>
        <div className="mt-5 flex gap-2">
          <Button variant="subtle" className="flex-1" onClick={() => navigate(`/client/sessions/${a.id}`)}>Keep session</Button>
          <Button variant="danger" className="flex-1" onClick={() => { cancelAppointment(a.id, reason); navigate("/client/sessions"); }}>Confirm cancellation</Button>
        </div>
      </Card>
    </div>
  );
}

// --- Waiting room (spec §17) -------------------------------------------------
export function WaitingRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const a = useAppt(id);
  const { client } = useStore();
  const t = a ? getTherapist(a.therapistId) : null;
  const [cam, setCam] = useState(true);
  const [mic, setMic] = useState(true);
  const [tested, setTested] = useState({ mic: false, speaker: false });
  if (!a || !t) return <div className="py-16 text-center text-ink-muted">Session not found.</div>;
  const cd = countdown(a.startISO);
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-heading text-2xl font-bold">Waiting room</h1>
      <p className="mt-1 text-ink-muted">Let's make sure everything works before you join.</p>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_300px]">
        <Card className="overflow-hidden">
          <div className="relative flex aspect-video items-center justify-center bg-ink">
            {cam ? <div className="flex flex-col items-center text-sage-200"><Avatar src={client.avatarUrl} name={client.displayName} size={80} /><p className="mt-2 text-sm">Camera preview (simulated)</p></div> : <div className="flex flex-col items-center text-sage-200/60"><VideoOff className="h-10 w-10" /><p className="mt-2 text-sm">Camera off</p></div>}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
              <button onClick={() => setMic(!mic)} className={cn("flex h-11 w-11 items-center justify-center rounded-full", mic ? "bg-white/20 text-white" : "bg-danger text-white")}>{mic ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}</button>
              <button onClick={() => setCam(!cam)} className={cn("flex h-11 w-11 items-center justify-center rounded-full", cam ? "bg-white/20 text-white" : "bg-danger text-white")}>{cam ? <VideoIcon className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}</button>
            </div>
          </div>
          <div className="p-4">
            <p className="text-sm text-ink-muted">We won't request real camera or microphone access for this prototype.</p>
          </div>
        </Card>
        <div className="space-y-3">
          <Card className="p-4 text-center">
            <Avatar src={t.photoUrl} name={t.displayName} size={56} className="mx-auto" />
            <p className="mt-2 font-semibold">{t.displayName}</p>
            <p className="text-xs text-ink-muted">{a.durationMinutes}m {a.sessionType}</p>
            <div className="mt-3 rounded-xl bg-sage-50 p-2.5 dark:bg-white/5"><p className="text-xs text-ink-muted">Starts in</p><p className="font-heading text-lg font-bold text-forest-700 dark:text-sage-100">{cd.done ? "Now" : cd.label}</p></div>
          </Card>
          <Card className="space-y-2 p-4">
            <button onClick={() => setTested({ ...tested, mic: true })} className="flex w-full items-center gap-2 rounded-lg border border-[color:var(--border)] p-2.5 text-sm"><Mic className="h-4 w-4 text-forest" /> Test microphone {tested.mic && <CheckCircle2 className="ml-auto h-4 w-4 text-success" />}</button>
            <button onClick={() => setTested({ ...tested, speaker: true })} className="flex w-full items-center gap-2 rounded-lg border border-[color:var(--border)] p-2.5 text-sm"><Volume2 className="h-4 w-4 text-forest" /> Test speaker {tested.speaker && <CheckCircle2 className="ml-auto h-4 w-4 text-success" />}</button>
            <div className="flex items-center gap-2 rounded-lg border border-[color:var(--border)] p-2.5 text-sm"><Wifi className="h-4 w-4 text-success" /> Network: good (simulated)</div>
          </Card>
        </div>
      </div>
      <Card className="mt-4 border-lavender-200 bg-lavender-50 p-4 text-sm text-ink-muted dark:border-lavender/20 dark:bg-lavender/10">
        <p className="font-medium text-forest-700 dark:text-sage-200">Before you join</p>
        Find a private, quiet space. Sessions are confidential and are not recorded by default.
      </Card>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="ghost" onClick={() => navigate(`/client/sessions/${a.id}`)}>Not now</Button>
        <Button size="lg" onClick={() => navigate(`/client/sessions/${a.id}/video`)}><VideoIcon className="h-4 w-4" /> Join session</Button>
      </div>
    </div>
  );
}

// --- Video consultation (spec §17) -------------------------------------------
const CONN_SEQUENCE = ["connecting", "connected", "connected", "weak", "connected"] as const;

export function Video() {
  const { id } = useParams();
  const navigate = useNavigate();
  const a = useAppt(id);
  const { client, completeAppointment } = useStore();
  const t = a ? getTherapist(a.therapistId) : null;
  const [cam, setCam] = useState(true);
  const [mic, setMic] = useState(true);
  const [conn, setConn] = useState<string>("connecting");
  const [elapsed, setElapsed] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [chat, setChat] = useState<{ from: string; text: string }[]>([{ from: "therapist", text: "Hi, so glad you could make it today." }]);
  const [msg, setMsg] = useState("");
  const [ended, setEnded] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const seqRef = useRef(0);

  useEffect(() => {
    const connTimer = setInterval(() => { seqRef.current = (seqRef.current + 1) % CONN_SEQUENCE.length; setConn(CONN_SEQUENCE[seqRef.current]); }, 6000);
    const tick = setInterval(() => setElapsed((e) => e + 1), 1000);
    const joinT = setTimeout(() => setConn("connected"), 2500);
    return () => { clearInterval(connTimer); clearInterval(tick); clearTimeout(joinT); };
  }, []);

  if (!a || !t) return <div className="py-16 text-center text-ink-muted">Session not found.</div>;

  if (ended) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
        <h1 className="mt-4 font-heading text-2xl font-bold">Session complete</h1>
        <p className="mt-2 text-ink-muted">Thank you for showing up for yourself today.</p>
        <div className="mt-6 flex flex-col gap-2">
          <Button size="lg" onClick={() => navigate(`/client/sessions/${a.id}/review`)}><Star className="h-4 w-4" /> Leave private feedback or review</Button>
          <Button variant="outline" onClick={() => navigate(`/client/booking?t=${a.therapistId}`)}><RefreshCw className="h-4 w-4" /> Rebook {t.displayName.split(" ")[0]}</Button>
          <Button variant="ghost" onClick={() => navigate("/client/home")}>Return to dashboard</Button>
        </div>
      </div>
    );
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-ink">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 text-sage-100">
        <div className="flex items-center gap-2">
          {conn === "connected" ? <Wifi className="h-4 w-4 text-success" /> : conn === "weak" ? <Wifi className="h-4 w-4 text-warning" /> : <Loader2 className="h-4 w-4 animate-spin" />}
          <span className="text-sm capitalize">{conn === "weak" ? "Weak connection" : conn}</span>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm"><Clock className="h-3.5 w-3.5" /> {mm}:{ss} / {a.durationMinutes}:00</div>
        <div className="flex items-center gap-1 text-xs"><Users className="h-3.5 w-3.5" /> 2</div>
      </div>

      {/* Stage */}
      <div className="relative flex-1">
        <div className="flex h-full items-center justify-center">
          {conn === "connecting" ? (
            <div className="flex flex-col items-center text-sage-200"><Loader2 className="h-10 w-10 animate-spin" /><p className="mt-3">Connecting you with {t.displayName}…</p></div>
          ) : (
            <div className="flex flex-col items-center text-sage-100"><Avatar src={t.photoUrl} name={t.displayName} size={120} /><p className="mt-3 font-heading text-lg font-semibold">{t.displayName}</p>{conn === "weak" && <Badge tone="warning">Reconnecting…</Badge>}</div>
          )}
        </div>
        {/* Self view */}
        <div className="absolute bottom-4 right-4 flex h-28 w-40 items-center justify-center rounded-xl border border-white/20 bg-ink-soft">
          {cam ? <Avatar src={client.avatarUrl} name={client.displayName} size={48} /> : <VideoOff className="h-6 w-6 text-sage-200/50" />}
        </div>
        {/* Chat */}
        {chatOpen && (
          <div className="absolute bottom-4 left-4 flex h-80 w-72 flex-col rounded-2xl bg-white shadow-lift dark:bg-[#122623]">
            <div className="border-b border-[color:var(--border)] p-3 text-sm font-semibold">Session chat</div>
            <div className="scroll-area flex-1 space-y-2 overflow-y-auto p-3">
              {chat.map((c, i) => <div key={i} className={cn("max-w-[80%] rounded-xl px-3 py-1.5 text-sm", c.from === "client" ? "ml-auto bg-forest text-white" : "bg-sage-100 text-ink dark:bg-white/10 dark:text-sage-50")}>{c.text}</div>)}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (msg.trim()) { setChat([...chat, { from: "client", text: msg }]); setMsg(""); } }} className="flex gap-2 border-t border-[color:var(--border)] p-2">
              <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Message…" className="flex-1 rounded-lg border border-[color:var(--border)] px-2 py-1.5 text-sm dark:bg-white/5" />
              <Button size="icon" type="submit"><Send className="h-4 w-4" /></Button>
            </form>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 py-5">
        <button onClick={() => setMic(!mic)} className={cn("flex h-12 w-12 items-center justify-center rounded-full", mic ? "bg-white/15 text-white" : "bg-danger text-white")}>{mic ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}</button>
        <button onClick={() => setCam(!cam)} className={cn("flex h-12 w-12 items-center justify-center rounded-full", cam ? "bg-white/15 text-white" : "bg-danger text-white")}>{cam ? <VideoIcon className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}</button>
        <button onClick={() => setChatOpen(!chatOpen)} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white"><MessageSquare className="h-5 w-5" /></button>
        <button onClick={() => document.documentElement.requestFullscreen?.()} className="hidden h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white sm:flex"><Maximize className="h-5 w-5" /></button>
        <button onClick={() => setReportOpen(true)} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white"><AlertTriangle className="h-5 w-5" /></button>
        <button onClick={() => { completeAppointment(a.id); setEnded(true); }} className="flex h-12 items-center gap-2 rounded-full bg-danger px-5 font-medium text-white"><PhoneOff className="h-5 w-5" /> End</button>
      </div>

      <ConfirmDialog open={reportOpen} onClose={() => setReportOpen(false)} onConfirm={() => useStore.getState().pushToast({ title: "Issue reported", description: "Our team will follow up (simulated).", variant: "success" })} title="Report a technical issue" description="Trouble with audio, video or connection? Let us know." reasonPrompt="Describe the issue" confirmLabel="Report" />
    </div>
  );
}

// --- Review (spec §18) -------------------------------------------------------
export function ReviewSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const a = useAppt(id);
  const { client, submitReview, pushToast } = useStore();
  const t = a ? getTherapist(a.therapistId) : null;
  const [ratings, setRatings] = useState({ overall: 0, communication: 0, professionalism: 0, comfort: 0, scheduling: 0 });
  const [text, setText] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [anonymous, setAnonymous] = useState(true);
  const [consent, setConsent] = useState(false);
  if (!a || !t || a.clientId !== client.id) return <div className="py-16 text-center text-ink-muted">Session not found.</div>;

  // Only completed, not-yet-reviewed appointments are eligible (spec §5.4, Test 10)
  if (a.status !== "completed") {
    return (
      <div className="mx-auto max-w-lg py-10">
        <EmptyState icon={AlertTriangle} title="Not eligible for a review yet" description={`You can leave a verified-session review once this appointment is completed. Its current status is "${statusLabel(a)}".`} />
        <div className="mt-4 text-center"><Button variant="outline" onClick={() => navigate("/client/sessions")}>Back to sessions</Button></div>
      </div>
    );
  }
  if (a.reviewId) {
    return (
      <div className="mx-auto max-w-lg py-10">
        <EmptyState icon={CheckCircle2} title="You've already reviewed this session" description="Only one review per completed session is allowed. You can request an edit or removal from support." />
        <div className="mt-4 text-center"><Button variant="outline" onClick={() => navigate("/client/sessions")}>Back to sessions</Button></div>
      </div>
    );
  }

  const RatingRow = ({ label, k }: { label: string; k: keyof typeof ratings }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label}</span>
      <div className="flex gap-1">{[1, 2, 3, 4, 5].map((i) => <button key={i} onClick={() => setRatings({ ...ratings, [k]: i })}><Star className={cn("h-6 w-6", i <= ratings[k] ? "fill-warning text-warning" : "text-ink-faint")} /></button>)}</div>
    </div>
  );

  const submit = () => {
    if (ratings.overall === 0) { pushToast({ title: "Please add an overall rating", variant: "warning" }); return; }
    if (visibility === "public" && !consent) { pushToast({ title: "Please confirm consent to publish", variant: "warning" }); return; }
    const r: Review = {
      id: `rv_${Date.now()}`, therapistId: t.id, appointmentId: a.id,
      overall: ratings.overall, communication: ratings.communication || ratings.overall, professionalism: ratings.professionalism || ratings.overall, comfort: ratings.comfort || ratings.overall, scheduling: ratings.scheduling || ratings.overall,
      text: text || undefined, anonymous, state: visibility === "public" ? "pending_moderation" : "submitted", createdAt: new Date().toISOString(),
    };
    submitReview(r);
    navigate("/client/sessions");
  };

  return (
    <div className="mx-auto max-w-xl">
      <Link to="/client/sessions" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back</Link>
      <h1 className="mt-3 font-heading text-2xl font-bold">Share your experience</h1>
      <p className="mt-1 text-ink-muted">Reviews are optional. Please don't include diagnoses, trauma or confidential session content.</p>
      <Card className="mt-4 p-5">
        <div className="flex items-center gap-3"><Avatar src={t.photoUrl} name={t.displayName} size={48} /><div><p className="font-semibold">{t.displayName}</p><p className="text-xs text-ink-muted">Verified session</p></div></div>
        <hr className="my-4 border-[color:var(--border)]" />
        <div className="space-y-3">
          <RatingRow label="Overall" k="overall" />
          <RatingRow label="Communication" k="communication" />
          <RatingRow label="Professionalism" k="professionalism" />
          <RatingRow label="Comfort & respect" k="comfort" />
          <RatingRow label="Scheduling experience" k="scheduling" />
        </div>
        <Field label="Written review (optional)" className="mt-4"><Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="What was helpful about your experience?" /></Field>
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium">Display preference</p>
          <RadioGroup value={visibility} onChange={setVisibility} options={[{ value: "public", label: "Public review", hint: "Shown after moderation. Your identity is never revealed." }, { value: "private", label: "Private feedback to the platform", hint: "Helps us improve; not shown publicly." }]} />
        </div>
        {visibility === "public" && (
          <div className="mt-3 space-y-2">
            <Checkbox checked={anonymous} onChange={setAnonymous} label="Post anonymously (recommended)" />
            <Checkbox checked={consent} onChange={setConsent} label="I consent to this review being published publicly after moderation." />
          </div>
        )}
        <div className="mt-4 rounded-lg bg-sage-50 p-3 text-xs text-ink-muted dark:bg-white/5"><ShieldCheck className="mr-1 inline h-3.5 w-3.5" /> Confidentiality reminder: never share diagnoses, medication, or private session details. Reviews are moderated before publishing.</div>
        <Button className="mt-5 w-full" size="lg" onClick={submit}>Submit</Button>
      </Card>
    </div>
  );
}
