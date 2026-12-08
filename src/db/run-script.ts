/**
 * Runs a command-line database script (migrations, seed) and always runs `cleanup`, which
 * closes the connection pool. A failure sets the exit code to 1 instead of calling
 * process.exit(): on Windows, writes to the terminal are asynchronous, and exiting right after
 * console.error() can drop the message, so a failed script looked like it printed nothing.
 */
export async function runScript(task: () => Promise<void>, cleanup: () => Promise<void>) {
  try {
    await task();
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await cleanup().catch(() => {});
  }
}
