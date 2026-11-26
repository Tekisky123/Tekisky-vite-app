import axios from "axios";
import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useParams } from "react-router-dom";
import baseURL from "../Common/Api";
import { FaFileDownload, FaIdCard, FaBuilding, FaUserCheck } from "react-icons/fa";

const SingleApplication = () => {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { id } = useParams();

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await axios.get(
          `${baseURL}consultancy/getoneuploadresume/${id}`
        );
        setApplication(response.data);
      } catch (error) {
        console.error("Error fetching application:", error);
        setError("Failed to fetch application data");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchApplication();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-600 font-semibold">
        Loading Application Profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center text-rose-500 font-semibold">
        Error: {error}
      </div>
    );
  }

  if (!application) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-500">
        No application found
      </div>
    );
  }

  const downloadPDF = () => {
    const pdf = new jsPDF();

    const imageUrl =
      "https://tekisky-pvt-ltd.vercel.app/images/logo/WhatsApp_Image_2024-04-30_at_12.39.09_86de1ffc-removebg-preview.png";
    try {
      pdf.addImage(imageUrl, "JPEG", 55, 5, 100, 25);
    } catch (e) {
      // Image failed to load, proceed without logo
    }

    pdf.setFontSize(14);
    pdf.text("Candidate Screening Sheet Summary", 14, 35);

    // Section 1: Job & Candidate Details
    pdf.setFontSize(11);
    pdf.autoTable({
      startY: 40,
      head: [["Job & Candidate Details", "Information"]],
      body: [
        ["Job Posting ID", application.jobPostingId || "DLTJP00065278"],
        ["Job Seeker ID", application.jobSeekerId || "N/A"],
        ["Vendor Name", application.vendorName || "Tekisky Pvt Ltd"],
        ["Position Applied", application.positionApplied || application.jobTitle || "N/A"],
        ["Requisition Received Date", application.requisitionReceivedDate || "N/A"],
        ["Full Name", application.fullName || "N/A"],
        ["Candidate Name as per PAN", application.candidateNameAsPerPan || application.fullName || "N/A"],
        ["Email", application.email || "N/A"],
        ["Contact No", application.mobileNumber || "N/A"],
        ["Total Experience", `${application.yearsOfExperience || application.totalExperience || "0"} Years`],
        ["Relevant Experience", `${application.relevantExperience || "0"} Years`],
        ["Current Location", application.currentLocation || "N/A"],
        ["Preferred Location", application.preferredLocation || "N/A"],
        ["Relocation (Yes/No)", application.relocation || "Yes"],
        ["Work Mode", application.workMode || application.preferredWorkMode || "Both"],
      ],
      theme: "striped",
    });

    // Section 2: Employment Details
    pdf.autoTable({
      startY: pdf.autoTable.previous.finalY + 8,
      head: [["Employment Details", "Information"]],
      body: [
        ["Current / Last Employer Name", application.currentEmployerName || "N/A"],
        ["Employment Tenure", `${application.employmentFromDate || "N/A"} to ${application.employmentToDate || "N/A"}`],
        ["Role Type", application.employmentType || "FTE"],
        ["Overseas Experience (Yes/No)", application.overseasExperience || "No"],
        ["Last Working Day / Serving Notice", application.lastWorkingDay || "N/A"],
        ["Notice Period", application.noticePeriod || "N/A"],
        ["Bench / Market Profile", application.benchOrMarketProfile || "Market Profile"],
        ["Contract Role Awareness (Yes/No)", application.contractRoleAwareness || "Yes"],
        ["Holding Other Offers (Yes/No)", application.holdingOtherOffers || "No"],
        ["Reason for Change", application.reasonForChange || "N/A"],
        ["Shift Availability (Yes/No)", application.shiftAvailability || "Yes"],
      ],
      theme: "striped",
    });

    // Section 3: Skills Assessment
    if (application.skillsAssessment && application.skillsAssessment.length > 0) {
      pdf.autoTable({
        startY: pdf.autoTable.previous.finalY + 8,
        head: [["Skill Name", "Projects Handled", "Rel. Exp (Yrs)", "Cand. Rating (1-5)", "Recr. Rating (1-5)"]],
        body: application.skillsAssessment.map((s) => [
          s.skillName || "—",
          s.projectsHandled || "—",
          s.relevantExperience || "—",
          s.candidateRating ? `${s.candidateRating}/5` : "—",
          s.recruiterRating ? `${s.recruiterRating}/5` : "—",
        ]),
        theme: "striped",
      });
    }

    // Soft Skills & Deloitte
    const additionalRows = [
      ["Earlier Worked with Deloitte (Yes/No)", application.earlierWorkedWithDeloitte || "No"],
    ];

    if (application.communicationSkills) {
      additionalRows.unshift(["Communication Skills", application.communicationSkills]);
    }
    if (application.listeningSkills) {
      additionalRows.unshift(["Listening Skills", application.listeningSkills]);
    }

    if (application.earlierWorkedWithDeloitte === "Yes") {
      additionalRows.push(["Deloitte Tenure", `${application.deloitteTenureFrom || "N/A"} to ${application.deloitteTenureTo || "N/A"}`]);
      additionalRows.push(["Deloitte Employment Type", application.deloitteEmploymentType || "N/A"]);
      additionalRows.push(["Deloitte Entity", application.deloitteEntity || "N/A"]);
      additionalRows.push(["Reason for Leaving Deloitte", application.reasonForLeavingDeloitte || "N/A"]);
    }

    additionalRows.push(["Relevant Documents", application.relevantDocuments || "N/A"]);
    additionalRows.push(["Long Leave in Next 6 Months", application.longLeavePlan || "No"]);
    additionalRows.push(["Comments / Other Concerns", application.otherComments || application.extraInformation || "N/A"]);

    // Recruiter Details
    if (application.deloitteRecruiter || application.vendorRecruiterName) {
      additionalRows.push(["Deloitte Recruiter", application.deloitteRecruiter || "N/A"]);
      additionalRows.push(["Deloitte CRM", application.deloitteCRM || "N/A"]);
      additionalRows.push(["Vendor Recruiter Name", application.vendorRecruiterName || "N/A"]);
      additionalRows.push(["Vendor Coordinator", application.vendorCoordinator || "N/A"]);
    }

    pdf.autoTable({
      startY: pdf.autoTable.previous.finalY + 8,
      head: [["Deloitte, Recruiter & Additional Details", "Information"]],
      body: additionalRows,
      theme: "striped",
    });

    pdf.save(`${application.fullName || "Candidate"}_Screening_Sheet.pdf`);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-blue-50 via-slate-50 to-indigo-50 p-4 sm:p-6">
      <div className="mt-20 w-full max-w-5xl rounded-2xl bg-white p-6 sm:p-10 shadow-xl border border-gray-100">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-6 border-b border-gray-100 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0092d5]">
              Candidate Screening Sheet
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
              {application.fullName}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Reference Application ID: <span className="font-mono font-semibold text-gray-700">{application._id}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Resume Button */}
            {application.resumeUrl && (
              <a
                href={application.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition shadow-sm"
              >
                <FaFileDownload className="h-3.5 w-3.5 text-emerald-600" />
                <span>View Resume</span>
              </a>
            )}

            {/* View PAN Card Button */}
            {application.panCardUrl && (
              <a
                href={application.panCardUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#0092d5] hover:bg-blue-100 transition shadow-sm"
              >
                <FaIdCard className="h-3.5 w-3.5 text-[#0092d5]" />
                <span>View PAN Card</span>
              </a>
            )}

            {/* View Offer Letter Button */}
            {application.offerLetterUrl && (
              <a
                href={application.offerLetterUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition shadow-sm"
              >
                <FaFileUpload className="h-3.5 w-3.5 text-indigo-600" />
                <span>View Offer Letter</span>
              </a>
            )}

            {/* View Salary Slip Button */}
            {application.salarySlipUrl && (
              <a
                href={application.salarySlipUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition shadow-sm"
              >
                <FaFileUpload className="h-3.5 w-3.5 text-amber-600" />
                <span>View Salary Slips</span>
              </a>
            )}

            {/* Download PDF Summary */}
            <button
              onClick={downloadPDF}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0092d5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#007bb5] transition shadow-sm"
            >
              <span>Download Screening PDF</span>
            </button>
          </div>
        </div>

        {/* SECTION 1: JOB & CANDIDATE DETAILS */}
        <div className="mb-8">
          <h2 className="mb-3 text-base font-bold text-gray-800 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-[#0092d5]">
              1
            </span>
            <span>Job & Candidate Details</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full table-auto text-xs sm:text-sm">
              <tbody className="divide-y divide-gray-100">
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700 w-1/3">Job Posting ID</td>
                  <td className="px-4 py-2.5 font-mono text-gray-900">{application.jobPostingId || "DLTJP00065278"}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Job Seeker ID</td>
                  <td className="px-4 py-2.5 font-mono text-gray-900">{application.jobSeekerId || "N/A"}</td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Vendor Name</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.vendorName || "Tekisky Pvt Ltd"}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Position Applied</td>
                  <td className="px-4 py-2.5 font-bold text-gray-900">
                    {application.positionApplied || application.jobTitle || application.primarySkill || "General Application"}
                  </td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Requisition Received Date</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.requisitionReceivedDate || "N/A"}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Full Name</td>
                  <td className="px-4 py-2.5 font-bold text-gray-900">{application.fullName}</td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Candidate Name as per PAN</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.candidateNameAsPerPan || application.fullName}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Email Address</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.email}</td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Contact / Mobile Number</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.mobileNumber}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Location (Current / Preferred)</td>
                  <td className="px-4 py-2.5 text-gray-900">
                    {application.currentLocation || "N/A"} / {application.preferredLocation || "N/A"}
                  </td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Relocation / Work Mode</td>
                  <td className="px-4 py-2.5 text-gray-900">
                    Relocation: <span className="font-semibold">{application.relocation || "Yes"}</span> · Work Mode: <span className="font-semibold">{application.workMode || application.preferredWorkMode || "Both"}</span>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Total & Relevant Experience</td>
                  <td className="px-4 py-2.5 text-gray-900">
                    Total: <span className="font-bold">{application.yearsOfExperience || application.totalExperience || "0"} yrs</span> · Relevant: <span className="font-bold">{application.relevantExperience || "0"} yrs</span>
                  </td>
                </tr>
                {application.expectedCTC && (
                  <tr className="bg-gray-50/70">
                    <td className="px-4 py-2.5 font-semibold text-gray-700">Expected CTC (LPA)</td>
                    <td className="px-4 py-2.5 font-bold text-[#0092d5]">{application.expectedCTC}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 2: EMPLOYMENT DETAILS */}
        <div className="mb-8">
          <h2 className="mb-3 text-base font-bold text-gray-800 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-[#0092d5]">
              2
            </span>
            <span>Employment Details</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full table-auto text-xs sm:text-sm">
              <tbody className="divide-y divide-gray-100">
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700 w-1/3">Current / Last Employer Name</td>
                  <td className="px-4 py-2.5 font-semibold text-gray-900">{application.currentEmployerName || "N/A"}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Employment Duration</td>
                  <td className="px-4 py-2.5 text-gray-900">
                    {application.employmentFromDate || "N/A"} to {application.employmentToDate || "Present"}
                  </td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Role Type (FTE / Contract)</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.employmentType || "FTE"}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Overseas Experience (Yes/No)</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.overseasExperience || "No"}</td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Last Working Day / Notice</td>
                  <td className="px-4 py-2.5 text-gray-900">
                    LWD: {application.lastWorkingDay || "N/A"} · Notice Period: <span className="font-semibold">{application.noticePeriod || "30 Days"}</span>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Bench / Market Profile</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.benchOrMarketProfile || "Market Profile"}</td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Awareness about Contract Role</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.contractRoleAwareness || "Yes"}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Holding Other Offers (Yes/No)</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.holdingOtherOffers || "No"}</td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Reason for Change</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.reasonForChange || "N/A"}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Shift Availability (Yes/No)</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.shiftAvailability || "Yes"}</td>
                </tr>
                {(application.currentCTC || application.expectedCTC) && (
                  <tr className="bg-gray-50/70">
                    <td className="px-4 py-2.5 font-semibold text-gray-700">CTC (Current / Expected)</td>
                    <td className="px-4 py-2.5 text-gray-900">
                      Current: {application.currentCTC || "N/A"} · Expected: {application.expectedCTC || "N/A"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 3: SKILLS ASSESSMENT */}
        <div className="mb-8">
          <h2 className="mb-3 text-base font-bold text-gray-800 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-[#0092d5]">
              3
            </span>
            <span>Skills Assessment</span>
          </h2>

          {application.skillsAssessment && application.skillsAssessment.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-gray-200 mb-4">
              <table className="w-full table-auto text-xs sm:text-sm">
                <thead>
                  <tr className="bg-gray-100 text-[11px] font-bold uppercase text-gray-700">
                    <th className="px-4 py-2.5 text-left">Top Skills (Relevant / Others)</th>
                    <th className="px-4 py-2.5 text-left">No. of Projects Handled</th>
                    <th className="px-4 py-2.5 text-left">Relevant Experience</th>
                    <th className="px-4 py-2.5 text-left">Candidate Rating (1-5)</th>
                    <th className="px-4 py-2.5 text-left text-purple-700">Recruiter Rating (1-5)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {application.skillsAssessment.map((s, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/20">
                      <td className="px-4 py-2.5 font-bold text-gray-900">{s.skillName || `Skill #${idx + 1}`}</td>
                      <td className="px-4 py-2.5 text-gray-800">{s.projectsHandled || "—"}</td>
                      <td className="px-4 py-2.5 text-gray-800">{s.relevantExperience || "—"} yrs</td>
                      <td className="px-4 py-2.5 font-semibold text-[#0092d5]">{s.candidateRating ? `${s.candidateRating} / 5` : "—"}</td>
                      <td className="px-4 py-2.5 font-semibold text-purple-700">{s.recruiterRating ? `${s.recruiterRating} / 5` : "Pending"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 p-4 text-xs text-gray-600 mb-4 bg-gray-50">
              <strong>Skills:</strong> {Array.isArray(application.skills) ? application.skills.join(", ") : application.skills || "N/A"}
            </div>
          )}

          {/* Optional Soft Skills (if present from previous submissions) */}
          {(application.communicationSkills || application.listeningSkills) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {application.communicationSkills && (
                <div className="rounded-xl border border-gray-200 p-3 bg-gray-50/60">
                  <span className="text-xs text-gray-500 block">Communication Skills:</span>
                  <span className="text-sm font-bold text-gray-900">{application.communicationSkills}</span>
                </div>
              )}
              {application.listeningSkills && (
                <div className="rounded-xl border border-gray-200 p-3 bg-gray-50/60">
                  <span className="text-xs text-gray-500 block">Listening Skills:</span>
                  <span className="text-sm font-bold text-gray-900">{application.listeningSkills}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* SECTION 4: DELOITTE DETAILS */}
        <div className="mb-8">
          <h2 className="mb-3 text-base font-bold text-gray-800 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-[#0092d5]">
              4
            </span>
            <span>Deloitte Details</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full table-auto text-xs sm:text-sm">
              <tbody className="divide-y divide-gray-100">
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700 w-1/3">Earlier Worked with Deloitte (Yes/No)</td>
                  <td className="px-4 py-2.5 font-bold text-gray-900">{application.earlierWorkedWithDeloitte || "No"}</td>
                </tr>
                {application.earlierWorkedWithDeloitte === "Yes" && (
                  <>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-gray-700">Deloitte Tenure</td>
                      <td className="px-4 py-2.5 text-gray-900">
                        {application.deloitteTenureFrom || "N/A"} to {application.deloitteTenureTo || "N/A"}
                      </td>
                    </tr>
                    <tr className="bg-gray-50/70">
                      <td className="px-4 py-2.5 font-semibold text-gray-700">Deloitte Employment Type</td>
                      <td className="px-4 py-2.5 text-gray-900">{application.deloitteEmploymentType || "N/A"}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-gray-700">Deloitte Entity</td>
                      <td className="px-4 py-2.5 text-gray-900">{application.deloitteEntity || "N/A"}</td>
                    </tr>
                    <tr className="bg-gray-50/70">
                      <td className="px-4 py-2.5 font-semibold text-gray-700">Reason for Leaving Deloitte</td>
                      <td className="px-4 py-2.5 text-gray-900">{application.reasonForLeavingDeloitte || "N/A"}</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 5: OTHER INFORMATION */}
        <div className="mb-8">
          <h2 className="mb-3 text-base font-bold text-gray-800 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-[#0092d5]">
              5
            </span>
            <span>Other Information</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full table-auto text-xs sm:text-sm">
              <tbody className="divide-y divide-gray-100">
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700 w-1/3">Offer Letter / Appointment Letter</td>
                  <td className="px-4 py-2.5 text-gray-900">
                    {application.offerLetterUrl ? (
                      <a href={application.offerLetterUrl} target="_blank" rel="noreferrer" className="text-[#0092d5] font-semibold underline hover:text-blue-700">
                        View Uploaded Offer Letter
                      </a>
                    ) : (application.relevantDocuments || "Not Attached")}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Plan for Long Leave (Next 6 Months)</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.longLeavePlan || "No"}</td>
                </tr>
                <tr className="bg-gray-50/70">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Last 3 Months Salary Slips</td>
                  <td className="px-4 py-2.5 text-gray-900">
                    {application.salarySlipUrl ? (
                      <a href={application.salarySlipUrl} target="_blank" rel="noreferrer" className="text-amber-700 font-semibold underline hover:text-amber-900">
                        View Uploaded Salary Slips
                      </a>
                    ) : (application.otherComments || "Not Attached")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 6: RECRUITER DETAILS */}
        <div className="mb-4">
          <h2 className="mb-3 text-base font-bold text-purple-900 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-100 text-xs font-bold text-purple-700">
              6
            </span>
            <span>Recruiter Details</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-purple-200 bg-purple-50/20">
            <table className="w-full table-auto text-xs sm:text-sm">
              <tbody className="divide-y divide-purple-100">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700 w-1/3">Deloitte Recruiter</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.deloitteRecruiter || "N/A"}</td>
                </tr>
                <tr className="bg-purple-50/40">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Deloitte CRM</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.deloitteCRM || "N/A"}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Vendor Recruiter Name</td>
                  <td className="px-4 py-2.5 font-semibold text-gray-900">{application.vendorRecruiterName || "Abdul Razzak"}</td>
                </tr>
                <tr className="bg-purple-50/40">
                  <td className="px-4 py-2.5 font-semibold text-gray-700">Vendor Coordinator</td>
                  <td className="px-4 py-2.5 text-gray-900">{application.vendorCoordinator || "N/A"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleApplication;