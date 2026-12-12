// Resolve hook for register.mjs: "./x.js" that does not exist -> "./x.ts".
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (error) {
    if (error?.code === "ERR_MODULE_NOT_FOUND" && /^\.{1,2}\/.*\.js$/.test(specifier)) {
      return next(specifier.replace(/\.js$/, ".ts"), context);
    }
    throw error;
  }
}
