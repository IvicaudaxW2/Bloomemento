import * as xsDns from 'node:dns'
import * as xsNodeCrypto from 'node:crypto'
import * as xsFiles from 'node:fs/promises'
import * as xsNet from 'node:net'
import * as xsNodePath from 'node:path'
import * as xsOs from 'node:os'
import * as xsHttp from 'node:http'
import * as xsElectron from 'electron'
import * as xsHost from 'obsidian'
import * as xsHttps from 'https'
import * as xsBuffer from 'buffer'
import * as xsZip from 'zlib'

const xsReleaseVersion="1.0.3"

export { xsDns, xsBuffer, xsElectron, xsFiles, xsHost, xsHttp, xsHttps, xsNet, xsNodeCrypto, xsNodePath, xsOs, xsReleaseVersion, xsZip }
