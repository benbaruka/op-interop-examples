/** Wait for N milliseconds */
export const sleep = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms))

/** Print a section separator with a label */
export function logStep(label: string): void {
  const line = '-'.repeat(50)
  console.log()
  console.log(line)
  console.log(`  ${label}`)
  console.log(line)
}

/** Print the result of a sendMessage call */
export function logSendResult(result: {
  txHash: string
  msgHash: string
}): void {
  console.log('  Message sent.')
  console.log(`  txHash  -> ${result.txHash}`)
  console.log(`  msgHash -> ${result.msgHash}`)
}

/** Print a message status with context */
export function logStatus(status: string): void {
  const label =
    status === 'relayed' ? 'relayed' :
    status === 'failed'  ? 'failed'  :
    'pending'
  console.log(`  status  -> ${label}`)
}
