#!/usr/bin/env node
/**
 * Agent wallet CLI — give an AI agent a USDC wallet on Base via Coinbase CDP.
 *
 * Commands:
 *   node src/wallet.mjs address              create/load the account, print its address
 *   node src/wallet.mjs balance              list token balances (USDC, ETH)
 *   node src/wallet.mjs send <to> <amount>   send USDC to any address
 *   node src/wallet.mjs withdraw <amount>    send USDC to your saved WITHDRAW_ADDRESS
 *
 * Set SMART_ACCOUNT=true in .env to use a gasless smart account (no ETH needed
 * for gas on Base mainnet). Otherwise a standard account is used, which needs a
 * small amount of ETH on Base to pay gas.
 */
import 'dotenv/config';
import { CdpClient } from '@coinbase/cdp-sdk';

const NETWORK = process.env.NETWORK || 'base';
const ACCOUNT_NAME = process.env.ACCOUNT_NAME || 'agent';
const USE_SMART = String(process.env.SMART_ACCOUNT).toLowerCase() === 'true';

const cdp = new CdpClient(); // CDP_API_KEY_ID / CDP_API_KEY_SECRET / CDP_WALLET_SECRET from env

async function getAccount() {
  const owner = await cdp.evm.getOrCreateAccount({ name: ACCOUNT_NAME });
  if (!USE_SMART) return owner;
  return cdp.evm.getOrCreateSmartAccount({ name: ACCOUNT_NAME + '-smart', owner });
}

function toUnits(amountStr) {
  return BigInt(Math.round(parseFloat(amountStr) * 1e6)); // USDC has 6 decimals
}

const [cmd, arg1, arg2] = process.argv.slice(2);

try {
  if (cmd === 'address') {
    const acct = await getAccount();
    console.log('Account:  ' + ACCOUNT_NAME + (USE_SMART ? ' (smart account)' : ' (standard account)'));
    console.log('Network:  ' + NETWORK);
    console.log('Address:  ' + acct.address);
  } else if (cmd === 'balance') {
    const acct = await getAccount();
    const { balances } = await cdp.evm.listTokenBalances({ address: acct.address, network: NETWORK });
    console.log('Address: ' + acct.address);
    if (!balances || balances.length === 0) { console.log('No token balances yet.'); }
    else for (const b of balances) {
      const sym = b.token?.symbol || b.token?.contractAddress || 'token';
      const dec = b.amount?.decimals ?? 0;
      const human = Number(b.amount?.amount ?? 0) / 10 ** dec;
      console.log(`  ${sym}: ${human}`);
    }
  } else if (cmd === 'send' || cmd === 'withdraw') {
    const to = cmd === 'withdraw' ? process.env.WITHDRAW_ADDRESS : arg1;
    const amount = cmd === 'withdraw' ? arg1 : arg2;
    if (!to) { console.error(cmd === 'withdraw' ? 'Set WITHDRAW_ADDRESS in .env' : 'Usage: send <to> <amount>'); process.exit(1); }
    if (!amount) { console.error(`Usage: ${cmd} ${cmd === 'send' ? '<to> ' : ''}<amountUSDC>`); process.exit(1); }
    const acct = await getAccount();
    console.log(`Sending ${amount} USDC from ${acct.address} to ${to} on ${NETWORK}...`);
    const { transactionHash } = await acct.transfer({ to, amount: toUnits(amount), token: 'usdc', network: NETWORK });
    console.log('Sent. Tx: ' + transactionHash);
    console.log('View: https://basescan.org/tx/' + transactionHash);
  } else {
    console.log('Commands: address | balance | send <to> <amountUSDC> | withdraw <amountUSDC>');
  }
} catch (err) {
  const msg = err?.errorMessage || err?.message || String(err);
  console.error('Error: ' + msg);
  if (/insufficient balance/i.test(msg) && !USE_SMART) {
    console.error('\nThis usually means the wallet has no ETH for gas. Either:');
    console.error('  1) send a little ETH (on Base) to the address above, or');
    console.error('  2) set SMART_ACCOUNT=true in .env for gasless transfers.');
  }
  process.exit(1);
}
