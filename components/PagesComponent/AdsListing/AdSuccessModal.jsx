import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import CustomLink from "@/components/Common/CustomLink";
import { t } from "@/utils";


const AdSuccessModal = ({
  openSuccessModal,
  setOpenSuccessModal,
  createdAdSlug,
}) => {
  const closeSuccessModal = () => {
    setOpenSuccessModal(false);
  };

  return (
    <Dialog open={openSuccessModal} onOpenChange={closeSuccessModal}>
      <DialogContent
        className="[&>button]:hidden !max-w-[520px] py-[50px] px-[30px] sm:px-[80px]"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader className="flex flex-col gap-4 items-center">
          <div className="h-44 w-44 flex items-center justify-center" role="img" aria-label="Success">
  <svg width="138" height="138" viewBox="0 0 144 144" aria-hidden="true">
    <circle cx="72" cy="72" r="71" fill="#0B1E34" />
    <path
      d="M38 73 L61 96 L107 48"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="11"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
</div>
          <DialogTitle className="text-3xl font-semibold text-center !p-0 mt-0">
            {t("adPostedSuccess")}
          </DialogTitle>
          <CustomLink
            href={`/my-listing/${createdAdSlug}`}
            className="py-3 px-6 bg-[#0B1E34] text-white rounded-md"
          >
            {t("viewAd")}
          </CustomLink>
          <CustomLink href="/" className="">
            {t("backToHome")}
          </CustomLink>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

export default AdSuccessModal;
