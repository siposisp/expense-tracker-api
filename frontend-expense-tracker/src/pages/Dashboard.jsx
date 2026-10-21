import DashboardHeader from "../components/DashboardHeader";
import SummaryCards from "../components/SummaryCards";

function Dashboard() {
    return (
        <div className="flex flex-col gap-6">
            <DashboardHeader />
            <SummaryCards />
        </div>
    );
}

export default Dashboard;