import {Membership, User} from "../../features/auth/auth.types";
import {Company} from "../../features/companies/type";
import {Job, JobCompany} from "../../features/jobs/types/job.type";
import {SavedJob} from "../../features/jobs/types/filter.type";
import {Application} from "../../features/applications/types";
import {Education, Experience, Profile, ProfileUpdate} from "../../features/Profile/type";

type Any = any;

export function unwrap<T = Any>(body: Any): T {
    return body && typeof body === 'object' && !Array.isArray(body) && 'data' in body ? body.data : body;
}

const str = (v: Any): string | undefined => (typeof v === 'string' && v.trim() !== '' ? v : undefined);
export const idOf = (v: Any): string => String(v?._id ?? v?.id ?? v ?? '');

export function normalizePage<T>(body: Any, map: (x: Any) => T, page: number, limit: number, ...listKeys: string[]) {
    const d = unwrap<Any>(body);
    let raw: Any = Array.isArray(d) ? d : undefined;
    if (!raw && d) {
        for (const k of [...listKeys, 'items', 'docs', 'data']) {
            if (Array.isArray(d[k])) { raw = d[k]; break; }
        }
    }
    const items: T[] = (raw ?? []).filter(Boolean).map(map);
    const total = Number(d?.total ?? d?.totalCount ?? body?.total ?? body?.totalCount ?? items.length);
    const pages = Number(d?.pages ?? d?.totalPages ?? body?.pages ?? body?.totalPages ?? Math.max(1, Math.ceil(total / limit)));
    const current = Number(d?.page ?? d?.currentPage ?? body?.page ?? page);
    return { items, total, page: current, pages: Math.max(1, pages) };
}

export function toMembership(m: Any): Membership {
    const c = m.company ?? {};
    return { company: { _id: idOf(c), name: c.name ?? '', logo: str(c.logo) ?? str(c.profileImg) }, role: m.role };
}

export function toUser(u: Any): User {
    return {
        _id: idOf(u),
        name: u?.name ?? '',
        email: u?.email ?? '',
        memberships: (u?.memberships ?? []).filter((m: Any) => m?.company).map(toMembership),
    };
}

export function toCompany(c: Any): Company {
    return {
        _id: idOf(c),
        name: c?.name ?? '',
        logo: str(c?.logo) ?? str(c?.profileImg),
        cover: str(c?.coverImg),
        industry: str(c?.industry),
        size: str(c?.companySize),
        location: str(c?.location),
        website: str(c?.website),
        description: str(c?.description),
        phone: str(c?.phone),
        foundedYear: typeof c?.foundedYear === 'number' ? c.foundedYear : undefined,
        openJobs: c?.openJobs ?? c?.openJobsCount ?? c?.jobsCount,
    };
}

export function toJobCompany(c: Any): JobCompany {
    if (c && typeof c === 'object') {
        return {
            _id: idOf(c), name: c.name ?? '', logo: str(c.logo) ?? str(c.profileImg),
            industry: str(c.industry), size: str(c.companySize), website: str(c.website), location: str(c.location),
        };
    }
    return { _id: String(c ?? ''), name: '' };
}

export function toJob(j: Any): Job {
    return {
        _id: idOf(j),
        company: toJobCompany(j?.company),
        title: j?.title ?? '',
        description: j?.description ?? '',
        location: j?.location ?? '',
        department: j?.department ?? '',
        employmentType: j?.employmentType ?? '',
        workplaceType: j?.workplaceType ?? '',
        salaryMin: j?.salaryMin ?? undefined,
        salaryMax: j?.salaryMax ?? undefined,
        skills: j?.skills ?? [],
        status: j?.status ?? '',
        startAt: j?.startAt ?? j?.createdAt ?? '',
        endAt: j?.endAt ?? null,
        createdAt: j?.createdAt ?? '',
        updatedAt: j?.updatedAt ?? '',
        hasApplied: j?.hasApplied,
    };
}

export function toSavedJob(s: Any): SavedJob | null {
    const j = s?.job ?? s;
    if (!j || typeof j !== 'object' || !j.title) return null;
    return { job: toJob(j), savedAt: s?.createdAt ?? s?.savedAt ?? j.createdAt ?? '' };
}

export function toApplication(a: Any): Application {
    const j = a?.job;
    return {
        _id: idOf(a),
        status: a?.status,
        coverNote: str(a?.coverNote),
        createdAt: a?.createdAt ?? '',
        updatedAt: a?.updatedAt ?? a?.createdAt ?? '',
        job: j && typeof j === 'object' ? { _id: idOf(j), title: j.title ?? '', location: j.location ?? '', company: toJobCompany(j.company) } : null,
    };
}

const month = (d?: string) => {
    if (!d) return '';
    const t = new Date(d);
    return Number.isNaN(t.getTime()) ? '' : t.toISOString().slice(0, 7)
};
const year = (d?: string) => {
    if (!d) return undefined;
    const t = new Date(d);
    return Number.isNaN(t.getTime()) ? undefined : t.getUTCFullYear();
};

export function toProfile(d: Any, fallback: { name: string; email: string }): Profile {
    const cvUrl = str(d?.cv);
    const experience: Experience[] = (d?.experience ?? []).map((e: Any) => ({
        title: e.position ?? '',
        company: e.company ?? '',
        startDate: month(e.startAt),
        endDate: e.current ? null : month(e.endAt) || null,
        description: str(e.description),
    }));
    const education: Education[] = (d?.education ?? []).map((e: Any) => ({
        degree: e.degree ?? '',
        fieldOfStudy: str(e.fieldOfStudy),
        school: e.institution ?? '',
        startYear: year(e.startAt),
        endYear: year(e.endAt) ?? null,
    }));
    return {
        name: str(d?.name) ?? fallback.name,
        email: str(d?.email) ?? fallback.email,
        avatarUrl: str(d?.profileImg),
        headline: str(d?.headline),
        location: str(d?.location),
        bio: str(d?.about) ?? str(d?.bio),
        openToWork: !!d?.openToWork,
        skills: d?.skills ?? [],
        experience,
        education,
        cvUrl,
        cvName: cvUrl ? decodeURIComponent(cvUrl.split('?')[0].split('/').pop() ?? '') || 'CV' : undefined,
        contact: { phone: str(d?.phone), website: str(d?.website), linkedin: str(d?.LinkedIn), visibility: d?.contactVisibility ?? 'applied' },
    };
}

export function toDetailsPayload(p: ProfileUpdate) {
    return {
        name: p.name,
        headline: p.headline,
        location: p.location,
        about: p.bio,
        bio: p.bio,
        skills: p.skills,
        openToWork: p.openToWork,
        phone: p.contact.phone,
        website: p.contact.website,
        LinkedIn: p.contact.linkedin,
        contactVisibility: p.contact.visibility,
        experience: p.experience.map((e) => ({
            company: e.company,
            position: e.title,
            startAt: e.startDate ? `${e.startDate}-01` : undefined,
            endAt: e.endDate ? `${e.endDate}-01` : undefined,
            description: e.description ?? '',
            current: !e.endDate,
        })),
        education: p.education.map((e) => ({
            institution: e.school,
            degree: e.degree,
            fieldOfStudy: e.fieldOfStudy ?? '',
            startAt: e.startYear ? `${e.startYear}-01-01` : undefined,
            endAt: e.endYear ? `${e.endYear}-12-31` : undefined,
        })),
    };
}

export function toMember(m: Any, myUserId: string): Member {
    const u = m?.user && typeof m.user === 'object' ? m.user : {};
    const userId = idOf(m?.user ?? m?.userId ?? u);
    return {
        id: idOf(m),
        userId,
        name: str(m?.name) ?? str(u.name),
        email: str(m?.email) ?? str(u.email) ?? '',
        role: m?.role,
        status: 'active',
        avatarUrl: str(m?.avatarUrl) ?? str(u.profileImg),
        isYou: !!myUserId && userId === myUserId,
    };
}