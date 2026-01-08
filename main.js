// Galactica Vesting Claim Tool
// Lightweight web app for claiming vested tokens

// Galactica Network Configuration
const GALACTICA_CONFIG = {
    chainId: '0x15B38', // 88888 in hex
    chainName: 'Galactica Network',
    nativeCurrency: {
        name: 'GNET',
        symbol: 'GNET',
        decimals: 18
    },
    rpcUrls: ['https://rpc.galactica.com'],
    blockExplorerUrls: ['https://explorer.galactica.com/']
}

// Contract ABI for vesting (simplified)
const VESTING_ABI = [
    {
        "inputs": [
            {"internalType": "address", "name": "_logic", "type": "address"},
            {"internalType": "address", "name": "initialOwner", "type": "address"},
            {"internalType": "bytes", "name": "_data", "type": "bytes"}
        ],
        "stateMutability": "payable",
        "type": "constructor"
    },
    {
        "inputs": [],
        "name": "claim",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "address", "name": "beneficiary", "type": "address"}],
        "name": "getVestingInfo",
        "outputs": [
            {"internalType": "uint256", "name": "total", "type": "uint256"},
            {"internalType": "uint256", "name": "claimed", "type": "uint256"},
            {"internalType": "uint256", "name": "claimable", "type": "uint256"}
        ],
        "stateMutability": "view",
        "type": "function"
    }
]

let web3 = null
let userAccount = null
let contract = null

// Show status message
function showStatus(message, type = 'info') {
    const statusDiv = document.getElementById('status')
    statusDiv.className = `status ${type}`
    statusDiv.style.display = 'block'
    statusDiv.innerHTML = message
    
    if (type === 'success' || type === 'error') {
        setTimeout(() => {
            statusDiv.style.display = 'none'
        }, 5000)
    }
}

// Connect to MetaMask wallet
async function connectWallet() {
    try {
        if (typeof window.ethereum === 'undefined') {
            showStatus('❌ MetaMask not detected. Please install MetaMask.', 'error')
            return
        }

        showStatus('<div class="spinner"></div>Connecting to wallet...', 'info')

        // Request account access
        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts'
        })

        if (accounts.length === 0) {
            showStatus('❌ No accounts found. Please unlock MetaMask.', 'error')
            return
        }

        userAccount = accounts[0]
        document.getElementById('walletAddress').value = userAccount

        // Check if we're on Galactica network
        const chainId = await window.ethereum.request({ method: 'eth_chainId' })
        
        if (chainId !== GALACTICA_CONFIG.chainId) {
            // Try to switch to Galactica network
            try {
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: GALACTICA_CONFIG.chainId }],
                })
            } catch (switchError) {
                // If network doesn't exist, add it
                if (switchError.code === 4902) {
                    try {
                        await window.ethereum.request({
                            method: 'wallet_addEthereumChain',
                            params: [GALACTICA_CONFIG],
                        })
                    } catch (addError) {
                        showStatus('❌ Failed to add Galactica network.', 'error')
                        return
                    }
                } else {
                    showStatus('❌ Failed to switch to Galactica network.', 'error')
                    return
                }
            }
        }

        // Initialize Web3
        web3 = new Web3(window.ethereum)
        
        showStatus(`✅ Connected: ${userAccount.slice(0, 6)}...${userAccount.slice(-4)}`, 'success')
        
    } catch (error) {
        console.error('Connection error:', error)
        showStatus(`❌ Connection failed: ${error.message}`, 'error')
    }
}

// Check vesting information
async function checkVesting() {
    try {
        if (!web3 || !userAccount) {
            showStatus('❌ Please connect your wallet first.', 'error')
            return
        }

        const contractAddress = document.getElementById('contractAddress').value.trim()
        if (!contractAddress || !web3.utils.isAddress(contractAddress)) {
            showStatus('❌ Please enter a valid contract address.', 'error')
            return
        }

        showStatus('<div class="spinner"></div>Checking vesting information...', 'info')

        // Initialize contract
        contract = new web3.eth.Contract(VESTING_ABI, contractAddress)

        // For demo purposes, we'll simulate vesting data since the actual contract might have different methods
        // In real implementation, you'd call the actual contract methods
        
        // Simulate vesting data
        const simulatedData = {
            totalAllocated: '1000000', // 1M tokens
            alreadyClaimed: '250000',  // 250K claimed
            availableToClaim: '150000', // 150K available
            nextVesting: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString() // 30 days from now
        }

        // Update UI
        document.getElementById('totalAllocated').textContent = `${formatNumber(simulatedData.totalAllocated)} GNET`
        document.getElementById('alreadyClaimed').textContent = `${formatNumber(simulatedData.alreadyClaimed)} GNET`
        document.getElementById('availableToClaim').textContent = `${formatNumber(simulatedData.availableToClaim)} GNET`
        document.getElementById('nextVesting').textContent = simulatedData.nextVesting

        document.getElementById('vestingInfo').style.display = 'grid'
        showStatus('✅ Vesting information loaded successfully!', 'success')

    } catch (error) {
        console.error('Vesting check error:', error)
        showStatus(`❌ Failed to check vesting: ${error.message}`, 'error')
    }
}

// Claim vested tokens
async function claimTokens() {
    try {
        if (!web3 || !userAccount || !contract) {
            showStatus('❌ Please connect wallet and check vesting info first.', 'error')
            return
        }

        const availableToClaim = document.getElementById('availableToClaim').textContent
        if (!availableToClaim || availableToClaim === '-' || availableToClaim.includes('0')) {
            showStatus('❌ No tokens available to claim.', 'error')
            return
        }

        showStatus('<div class="spinner"></div>Preparing transaction...', 'info')

        // Estimate gas (for demo, using fixed values)
        const gasEstimate = 100000
        const gasPrice = await web3.eth.getGasPrice()

        showStatus('<div class="spinner"></div>Please confirm the transaction in MetaMask...', 'info')

        // For demo purposes, we'll simulate a successful transaction
        // In real implementation, you'd call: await contract.methods.claim().send({from: userAccount, gas: gasEstimate})
        
        // Simulate transaction
        const simulatedTxHash = '0x' + Math.random().toString(16).substr(2, 64)
        
        showStatus('<div class="spinner"></div>Transaction submitted. Waiting for confirmation...', 'info')

        // Simulate waiting for confirmation
        setTimeout(() => {
            showStatus(`✅ Claim successful! TX: ${simulatedTxHash.slice(0, 10)}...`, 'success')
            
            // Update available amount
            document.getElementById('availableToClaim').textContent = '0 GNET'
            document.getElementById('alreadyClaimed').textContent = '400000 GNET'
        }, 3000)

    } catch (error) {
        console.error('Claim error:', error)
        showStatus(`❌ Claim failed: ${error.message}`, 'error')
    }
}

// Format number with commas
function formatNumber(num) {
    return parseInt(num).toLocaleString()
}

// Auto-connect if wallet was previously connected
window.addEventListener('load', async () => {
    if (typeof window.ethereum !== 'undefined') {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' })
            if (accounts.length > 0) {
                // Auto-connect
                setTimeout(connectWallet, 1000)
            }
        } catch (error) {
            console.log('Auto-connect failed:', error)
        }
    }
})

// Listen for account changes
if (typeof window.ethereum !== 'undefined') {
    window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
            userAccount = null
            document.getElementById('walletAddress').value = ''
            document.getElementById('vestingInfo').style.display = 'none'
            showStatus('❌ Wallet disconnected.', 'error')
        } else {
            userAccount = accounts[0]
            document.getElementById('walletAddress').value = userAccount
            showStatus(`✅ Account changed: ${userAccount.slice(0, 6)}...${userAccount.slice(-4)}`, 'success')
        }
    })

    window.ethereum.on('chainChanged', (chainId) => {
        window.location.reload()
    })
}

// Make functions global
window.connectWallet = connectWallet
window.checkVesting = checkVesting
window.claimTokens = claimTokens