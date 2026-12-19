// ImageKit client — sirf tab banta hai jab IMAGEKIT_PRIVATE_KEY set ho.
import ImageKit from "@imagekit/nodejs";
import env from "./env.js";

const imageKit = env.imageUploadEnabled
  ? new ImageKit({ privateKey: env.imageKitPrivateKey })
  : null;

export default imageKit;
