import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

import CustomLink from "@/components/Common/CustomLink";
import { t } from "@/utils";


const AdEditSuccessModal = ({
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
        className="[&>button]:hidden lgmax-w-[100px]"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="flex flex-col justify-center items-center">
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
            <h2 className="text-3xl font-semibold">{t("adEditedSuccess")}</h2>
          </div>
          <CustomLink
            href={`/my-listing/${createdAdSlug}`}
            className="py-3 px-6 bg-[#0B1E34] text-white rounded-md"
          >
            {t("viewAd")}
          </CustomLink>
          <CustomLink href="/" className="">
            {t("backToHome")}
          </CustomLink>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdEditSuccessModal;
