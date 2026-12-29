import cloudinary from "@/lib/cloudinary";
import { collections } from "@/lib/firebase";

// Moves CVs uploaded before private storage existed. Safe to run again.
// Without --apply it only counts them.
const isApplying = process.argv.includes("--apply");

async function main() {
  const users = await collections.users.get();
  const publicCvs = users.docs.filter((doc) => {
    const cv = doc.data().cv;
    return cv?.publicId && cv.type !== "private";
  });

  console.log(`${publicCvs.length} public CV(s) found.`);
  if (!isApplying) {
    console.log("Nothing was changed. Run again with -- --apply to move them.");
    return;
  }

  let failed = 0;
  for (const doc of publicCvs) {
    const { publicId } = doc.data().cv;
    try {
      const options = { resource_type: "raw", type: "private" };
      // Already moved if an earlier run stopped before saving to Firestore.
      const isMoved = await cloudinary.api.resource(publicId, options).then(
        () => true,
        () => false
      );
      if (!isMoved) {
        await cloudinary.uploader.rename(publicId, publicId, {
          resource_type: "raw",
          type: "upload",
          to_type: "private",
          invalidate: true,
        });
      }
      await doc.ref.update({ "cv.type": "private", "cv.url": null });
    } catch (error) {
      failed += 1;
      console.error(`Could not move the CV of user ${doc.id}:`, error);
    }
  }

  console.log(`Moved ${publicCvs.length - failed}, failed ${failed}.`);
  if (failed) process.exitCode = 1;
}

main();