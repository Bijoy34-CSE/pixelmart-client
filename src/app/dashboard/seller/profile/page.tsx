import ProfileForm from "@/components/dashboard/ProfileForm";
import VerificationCard from "@/components/seller/VerificationCard";

export default function SellerProfilePage() {
  return (
    <>
      <ProfileForm description="How you appear to buyers on your public seller page." />
      <VerificationCard />
    </>
  );
}