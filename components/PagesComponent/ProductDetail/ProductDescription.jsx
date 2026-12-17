import parse from "html-react-parser";

const ProductDescription = ({ productDetails }) => {
  const translated_item = productDetails?.translated_item;

  const fullDescription =
    translated_item?.description?.replace(/\n/g, "<br />") ||
    productDetails?.description?.replace(/\n/g, "<br />");

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-full prose lg:prose-lg break-words">
        {parse(fullDescription || "")}
      </div>
    </div>
  );
};

export default ProductDescription;