import { Suspense } from "react";
import AiTriageBanner from "@/components/home/AiTriageBanner";
import Banner from "@/components/home/Banner";
import BrowseDepartments from "@/components/home/BrowseDepartments";
import FeaturedSpecialists, {
    FeaturedSpecialistsSkeleton,
} from "@/components/home/FeaturedSpecialists";
import HowItWorks from "@/components/home/HowItWorks";
import PatientTestimonialsLive, {
    PatientTestimonialsSkeleton,
} from "@/components/home/PatientTestimonialsLive";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export default function Home() {
    return (
        <div>
            <Banner />
            <BrowseDepartments />
            <Suspense fallback={<FeaturedSpecialistsSkeleton />}>
                <FeaturedSpecialists />
            </Suspense>
            <HowItWorks />
            <AiTriageBanner />
            <WhyChooseUs />
            <Suspense fallback={<PatientTestimonialsSkeleton />}>
                <PatientTestimonialsLive />
            </Suspense>
        </div>
    );
}
