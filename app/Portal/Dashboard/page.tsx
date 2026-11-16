import StudentProfileOverview from "@/app/Components/StudentProfileOverview";
import { verifySession } from "@/lib/session";
import InstructorDashboardClient from "@/app/Components/InstructorDashboardClient";

const Dashboard = async () => {
  const auth = await verifySession();

  if (!auth?.account) {
    return <div>Something went Wrong, Please log in again :/</div>;
  }
  

  if (("instructorCode" in auth.account) ) {
    const instructor = {
        id:  auth.account.id,
        instructorCode: auth.account.instructorCode,
        name: auth.account.name,
        email: auth.account.email,
        profileUrl: auth.account.profileUrl,
  }
    return <InstructorDashboardClient instructor={instructor} />;
  }

  if (("userCode" in auth.account )) {
    return <StudentProfileOverview student={auth.account} />;
  }

};

export default Dashboard;