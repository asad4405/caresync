import AiTriageBanner from "@/components/home/AiTriageBanner";
import Banner from "@/components/home/Banner";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export default function Home() {
    return (
        <div>
            <Banner/>
            <HowItWorks/>
            <AiTriageBanner/>
            <WhyChooseUs/>
        </div>
    );
}
