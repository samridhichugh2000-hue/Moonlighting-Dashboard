"use node";
import { action } from "../_generated/server";
import { api } from "../_generated/api";

// ⚠️ REPLACE WITH REAL RMS ENDPOINT
// When RMS API is available, replace the mock data below with:
//   const response = await fetch(`${process.env.RMS_BASE_URL}/api/employees`, {
//     headers: { Authorization: `Bearer ${process.env.RMS_API_TOKEN}` },
//   });
//   const employees = await response.json();
// Then map each employee to the upsertEmployee mutation format.

const MOCK_RMS_EMPLOYEES = [
  { rmsEmployeeId: "EMP001", name: "Aarav Sharma", email: "aarav.sharma@koenig-solutions.com", department: "Engineering", designation: "Senior Developer", linkedInUrl: "https://linkedin.com/in/aarav-sharma" },
  { rmsEmployeeId: "EMP002", name: "Priya Mehta", email: "priya.mehta@koenig-solutions.com", department: "Engineering", designation: "Full Stack Developer", linkedInUrl: "https://linkedin.com/in/priya-mehta-dev" },
  { rmsEmployeeId: "EMP003", name: "Rohan Gupta", email: "rohan.gupta@koenig-solutions.com", department: "Sales", designation: "Account Executive", linkedInUrl: "https://linkedin.com/in/rohan-gupta-sales" },
  { rmsEmployeeId: "EMP004", name: "Ananya Krishnan", email: "ananya.krishnan@koenig-solutions.com", department: "HR", designation: "HR Manager", linkedInUrl: "https://linkedin.com/in/ananya-krishnan-hr" },
  { rmsEmployeeId: "EMP005", name: "Vikram Singh", email: "vikram.singh@koenig-solutions.com", department: "Engineering", designation: "DevOps Engineer" },
  { rmsEmployeeId: "EMP006", name: "Neha Patel", email: "neha.patel@koenig-solutions.com", department: "Marketing", designation: "Marketing Specialist", linkedInUrl: "https://linkedin.com/in/neha-patel-marketing" },
  { rmsEmployeeId: "EMP007", name: "Arjun Nair", email: "arjun.nair@koenig-solutions.com", department: "Engineering", designation: "Backend Developer", linkedInUrl: "https://linkedin.com/in/arjun-nair-backend" },
  { rmsEmployeeId: "EMP008", name: "Kavya Reddy", email: "kavya.reddy@koenig-solutions.com", department: "Finance", designation: "Finance Analyst", linkedInUrl: "https://linkedin.com/in/kavya-reddy-finance" },
  { rmsEmployeeId: "EMP009", name: "Siddharth Joshi", email: "siddharth.joshi@koenig-solutions.com", department: "Engineering", designation: "Frontend Developer", linkedInUrl: "https://linkedin.com/in/siddharth-joshi-frontend" },
  { rmsEmployeeId: "EMP010", name: "Ishaan Verma", email: "ishaan.verma@koenig-solutions.com", department: "Sales", designation: "Sales Manager", linkedInUrl: "https://linkedin.com/in/ishaan-verma-sales" },
  { rmsEmployeeId: "EMP011", name: "Riya Desai", email: "riya.desai@koenig-solutions.com", department: "Operations", designation: "Operations Lead", linkedInUrl: "https://linkedin.com/in/riya-desai-ops" },
  { rmsEmployeeId: "EMP012", name: "Aditya Kumar", email: "aditya.kumar@koenig-solutions.com", department: "Engineering", designation: "QA Engineer", linkedInUrl: "https://linkedin.com/in/aditya-kumar-qa" },
  { rmsEmployeeId: "EMP013", name: "Tanvi Shah", email: "tanvi.shah@koenig-solutions.com", department: "Marketing", designation: "Content Writer", linkedInUrl: "https://linkedin.com/in/tanvi-shah-content" },
  { rmsEmployeeId: "EMP014", name: "Karan Malhotra", email: "karan.malhotra@koenig-solutions.com", department: "Engineering", designation: "Data Engineer", linkedInUrl: "https://linkedin.com/in/karan-malhotra-data" },
  { rmsEmployeeId: "EMP015", name: "Pooja Iyer", email: "pooja.iyer@koenig-solutions.com", department: "HR", designation: "Recruiter", linkedInUrl: "https://linkedin.com/in/pooja-iyer-recruiter" },
  { rmsEmployeeId: "EMP016", name: "Nikhil Bhatia", email: "nikhil.bhatia@koenig-solutions.com", department: "Engineering", designation: "Cloud Architect", linkedInUrl: "https://linkedin.com/in/nikhil-bhatia-cloud" },
  { rmsEmployeeId: "EMP017", name: "Shreya Agarwal", email: "shreya.agarwal@koenig-solutions.com", department: "Finance", designation: "Senior Accountant" },
  { rmsEmployeeId: "EMP018", name: "Rahul Saxena", email: "rahul.saxena@koenig-solutions.com", department: "Sales", designation: "Business Development", linkedInUrl: "https://linkedin.com/in/rahul-saxena-biz" },
  { rmsEmployeeId: "EMP019", name: "Divya Nambiar", email: "divya.nambiar@koenig-solutions.com", department: "Operations", designation: "Project Coordinator", linkedInUrl: "https://linkedin.com/in/divya-nambiar-pm" },
  { rmsEmployeeId: "EMP020", name: "Amit Tiwari", email: "amit.tiwari@koenig-solutions.com", department: "Engineering", designation: "Security Engineer", linkedInUrl: "https://linkedin.com/in/amit-tiwari-security" },
];

export const syncEmployeesFromRMS = action({
  args: {},
  handler: async (ctx): Promise<{ synced: number; source: string }> => {
    // ⚠️ REPLACE WITH REAL RMS ENDPOINT
    // const rmsBaseUrl = process.env.RMS_BASE_URL;
    // const rmsToken = process.env.RMS_API_TOKEN;
    // if (rmsBaseUrl && rmsToken) {
    //   const response = await fetch(`${rmsBaseUrl}/api/v1/employees?status=active`, {
    //     headers: {
    //       Authorization: `Bearer ${rmsToken}`,
    //       'Content-Type': 'application/json',
    //     },
    //   });
    //   if (!response.ok) throw new Error(`RMS API error: ${response.status}`);
    //   const data = await response.json();
    //   employees = data.employees.map((e: any) => ({
    //     rmsEmployeeId: e.employee_id,
    //     name: `${e.first_name} ${e.last_name}`,
    //     email: e.work_email,
    //     department: e.department_name,
    //     designation: e.job_title,
    //     linkedInUrl: e.linkedin_url,
    //   }));
    // }

    // Using mock data for now
    let synced = 0;
    for (const emp of MOCK_RMS_EMPLOYEES) {
      await ctx.runMutation(api.employees.upsertEmployee, emp);
      synced++;
    }
    return { synced, source: "mock" };
  },
});
