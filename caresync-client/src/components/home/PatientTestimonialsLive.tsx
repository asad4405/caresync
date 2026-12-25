import PatientTestimonials from "@/components/home/PatientTestimonials";
import { getPublicReviewsAction } from "@/lib/actions/web/web.actions";

export function PatientTestimonialsSkeleton() {
    return (
        <section className="border-t border-border/60 py-14 md:py-20">
            <div className="mb-10 space-y-2">
                <div className="h-6 w-32 animate-pulse rounded-full bg-muted" />
                <div className="h-9 w-72 animate-pulse rounded-lg bg-muted" />
                <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
            </div>
            <div className="grid gap-6 md:grid-cols-3">
                {[0, 1, 2].map((item) => (
                    <div
                        key={item}
                        className="h-56 animate-pulse rounded-2xl border border-border bg-card"
                    />
                ))}
            </div>
        </section>
    );
}

export default async function PatientTestimonialsLive() {
    const testimonials = await getPublicReviewsAction(12);
    return <PatientTestimonials testimonials={testimonials} />;
}
