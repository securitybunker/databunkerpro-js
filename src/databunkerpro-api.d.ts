interface RequestMetadata {
    [key: string]: any;
}
interface BasicOptions {
    finaltime?: string;
    slidingtime?: string;
}
interface FileOptions {
    mimetype?: string;
    tags?: string[] | string;
    finaltime?: string;
    slidingtime?: string;
}
interface FileSelector {
    fileuuid?: string;
    filename?: string;
    tag?: string;
    full?: boolean;
}
interface LegalBasisOptions {
    brief: string;
    status?: string;
    module?: string;
    fulldesc?: string;
    shortdesc?: string;
    basistype?: string;
    requiredmsg?: string;
    requiredflag?: boolean;
}
interface LegalBasisUpdateOptions {
    status?: string;
    module?: string;
    fulldesc?: string;
    shortdesc?: string;
    basistype?: string;
    requiredmsg?: string;
    requiredflag?: boolean;
}
interface AgreementAcceptOptions {
    agreementmethod?: string;
    referencecode?: string;
    starttime?: string;
    finaltime?: string;
    status?: string;
    lastmodifiedby?: string;
}
interface UserOptions {
    groupname?: string | number;
    groupid?: number;
    rolename?: string | number;
    roleid?: number;
    slidingtime?: string;
    finaltime?: string;
}
interface SharedRecordOptions {
    fields?: string;
    partner?: string;
    appname?: string;
    finaltime?: string;
}
interface ProcessingActivityUpdateOptions {
    newactivity?: string;
    title?: string;
    script?: string;
    fulldesc?: string;
    applicableto?: string;
}
interface TenantOptions {
    tenantname: string;
    tenantorg: string;
    email: string;
}
interface ProcessingActivityOptions {
    activity: string;
    title?: string;
    script?: string;
    fulldesc?: string;
    applicableto?: string;
}
interface GroupOptions {
    groupname: string;
    grouptype?: string;
    groupdesc?: string;
}
interface RoleOptions {
    rolename: string;
    roledesc?: string;
}
interface TokenOptions {
    unique?: boolean;
    slidingtime?: string;
    finaltime?: string;
    tags?: string[] | string;
}
interface PatchOperation {
    op: string;
    path: string;
    value?: any;
}
interface PolicyOptions {
    policyname: string;
    policydesc?: string;
    policy: any;
}
export declare class DatabunkerproAPI {
    private baseURL;
    private xBunkerToken;
    private xBunkerTenant;
    constructor(baseURL: string, xBunkerToken?: string, xBunkerTenant?: string);
    private makeRequest;
    rawRequest(endpoint: string, data?: any, requestMetadata?: RequestMetadata | null): Promise<Blob>;
    createUser(profile: any, options?: UserOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Creates multiple users in bulk with their profiles and group information
     * @param {Array<Object>} records - Array of user records to create
     * @param {Object} [options={}] - Global options for all users
     * @param {string} [options.finaltime] - Global expiration time for all users
     * @param {string} [options.slidingtime] - Global sliding time period for all users
     * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
     * @returns {Promise<Object>} The created users information
     * @example
     * // Create multiple users with global time settings
     * const users = await api.createUsersBulk([
     *   {
     *     profile: { email: 'user1@example.com', name: 'User One' },
     *     groupname: 'premium'
     *   },
     *   {
     *     profile: { email: 'user2@example.com', name: 'User Two' },
     *     groupid: 123
     *   }
     * ], {
     *   finaltime: '100d',
     *   slidingtime: '30d'
     * });
     */
    createUsersBulk(records: any[], options?: BasicOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    getUser(mode: string, identity: string, version?: number | null, requestMetadata?: RequestMetadata | null): Promise<any>;
    updateUser(mode: string, identity: string, profile: any, requestMetadata?: RequestMetadata | null): Promise<any>;
    requestUserUpdate(mode: string, identity: string, profile: any, requestMetadata?: RequestMetadata | null): Promise<any>;
    patchUser(mode: string, identity: string, patch: PatchOperation[], requestMetadata?: RequestMetadata | null): Promise<any>;
    requestUserPatch(mode: string, identity: string, patch: PatchOperation[], requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteUser(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Deletes multiple users in bulk
     * @param {Array<Object>} users - Array of user identifiers to delete
     * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
     * @returns {Promise<Object>} The bulk deletion result
     * @example
     * // Delete multiple users by their identifiers
     * const result = await api.deleteUsersBulk([
     *   { mode: 'email', identity: 'user1@example.com' },
     *   { mode: 'email', identity: 'user2@example.com' },
     *   { mode: 'phone', identity: '+1234567890' }
     * ]);
     */
    deleteUsersBulk(users: Array<{
        mode: string;
        identity: string;
    }>, requestMetadata?: RequestMetadata | null): Promise<any>;
    requestUserDeletion(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    searchUser(identity: string, unlockuuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listUserVersions(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    preloginUser(mode: string, identity: string, code: string, captchacode: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    loginUser(mode: string, identity: string, smscode: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    createCaptcha(requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Creates an access token for a user
     * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
     * @param {string} identity - User's identifier corresponding to the mode
     * @param {BasicOptions} [options] - Optional parameters for token creation
     * @param {RequestMetadata} [requestMetadata] - Optional request metadata
     * @returns {Promise<Object>} The created token information
     */
    createUserXToken(mode: string, identity: string, options?: BasicOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Creates an access token for a role
     * @param {string|number} roleref - Role ID or name
     * @param {BasicOptions} [options] - Optional parameters for token creation
     * @param {RequestMetadata} [requestMetadata] - Optional request metadata
     * @returns {Promise<Object>} The created token information
     */
    createRoleXToken(roleref: string | number, options?: BasicOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    getUserRequest(requestuuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listUserRequests(mode: string, identity: string, offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Cancels a user request
     * @param {string} requestuuid - UUID of the request to cancel
     * @param {Object} [options={}] - Optional parameters for cancellation
     * @param {string} [options.reason] - Reason for cancellation
     * @param {Object} [requestMetadata=null] - Optional request metadata
     * @returns {Promise<Object>} The cancellation result
     */
    cancelUserRequest(requestuuid: string, options?: any, requestMetadata?: RequestMetadata | null): Promise<any>;
    approveUserRequest(requestuuid: string, options?: any, requestMetadata?: RequestMetadata | null): Promise<any>;
    createAppData(mode: string, identity: string, appname: string, appdata: any, requestMetadata?: RequestMetadata | null): Promise<any>;
    getAppData(mode: string, identity: string, appname: string, version?: number | null, requestMetadata?: RequestMetadata | null): Promise<any>;
    updateAppData(mode: string, identity: string, appname: string, appdata: any, requestMetadata?: RequestMetadata | null): Promise<any>;
    requestAppDataUpdate(mode: string, identity: string, appname: string, appdata: any, requestMetadata?: RequestMetadata | null): Promise<any>;
    listAppDataNames(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteAppData(mode: string, identity: string, appname: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listAppDataVersions(mode: string, identity: string, appname: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listAppNames(requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Stores an encrypted file for a user
     * @param mode - User identification mode (e.g., 'email', 'phone', 'token')
     * @param identity - User's identifier corresponding to the mode
     * @param filename - Name of the file
     * @param filedata - File content, base64-encoded
     * @param options - Optional mimetype, tags and expiration
     * @param requestMetadata - Additional metadata to include with the request
     * @returns The stored file information, including its fileuuid
     */
    createFile(mode: string, identity: string, filename: string, filedata: string, options?: FileOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Gets a user file, selected by fileuuid, filename or tag
     * @param mode - User identification mode
     * @param identity - User's identifier corresponding to the mode
     * @param options - Selection options; one of fileuuid, filename or tag is required
     * @param requestMetadata - Additional metadata to include with the request
     * @returns The file metadata, and its content with full
     */
    getFile(mode: string, identity: string, options?: FileSelector, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Downloads a user file as a Blob, suitable for a browser download link
     * @param mode - User identification mode
     * @param identity - User's identifier corresponding to the mode
     * @param fileuuid - UUID of the file
     * @param requestMetadata - Additional metadata to include with the request
     * @returns The decrypted file content
     */
    downloadFile(mode: string, identity: string, fileuuid: string, requestMetadata?: RequestMetadata | null): Promise<Blob>;
    /**
     * Lists the metadata of files owned by a user
     * @param mode - User identification mode
     * @param identity - User's identifier corresponding to the mode
     * @param tag - Return only files carrying this tag. A single tag only.
     * @param requestMetadata - Additional metadata to include with the request
     * @returns The list of files, each with its tags
     */
    listUserFiles(mode: string, identity: string, tag?: string | null, requestMetadata?: RequestMetadata | null): Promise<any>;
    addFileTags(mode: string, identity: string, fileuuid: string, tags: string[] | string, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteFileTags(mode: string, identity: string, fileuuid: string, tags: string[] | string, requestMetadata?: RequestMetadata | null): Promise<any>;
    renameFileTag(mode: string, identity: string, fileuuid: string, tag: string, newtag: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteFile(mode: string, identity: string, fileuuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    createLegalBasis(options: LegalBasisOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    updateLegalBasis(brief: string, options: LegalBasisUpdateOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteLegalBasis(brief: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listAgreements(requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Records user's acceptance of a legal basis/agreement
     * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
     * @param {string} identity - User's identifier corresponding to the mode (e.g., email address, phone number)
     * @param {string} brief - Unique identifier of the legal basis/agreement being accepted
     * @param {Object} [options={}] - Optional parameters for agreement acceptance
     * @param {string} [options.agreementmethod] - Method of agreement (e.g., 'web-form', 'checkbox', 'signature')
     * @param {string} [options.lastmodifiedby] - Identifier of the person/system that last modified this agreement
     * @param {string} [options.referencecode] - External reference code or identifier for this acceptance
     * @param {string} [options.starttime] - Start time of the agreement validity (ISO 8601 format)
     * @param {string} [options.finaltime] - End time of the agreement validity (ISO 8601 format)
     * @param {string} [options.status] - Status of the agreement (e.g., 'pending', 'active', 'expired')
     * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
     * @returns {Promise<Object>} The recorded agreement acceptance
     * @example
     * // Record user's acceptance of marketing consent with additional details
     * const acceptance = await api.acceptAgreement(
     *   'email',
     *   'user@example.com',
     *   'marketing-consent',
     *   {
     *     agreementmethod: 'web-form',
     *     referencecode: 'REF123',
     *     starttime: '10d',
     *     finaltime: '100d',
     *     status: 'active',
     *     lastmodifiedby: 'admin@company.com'
     *   }
     * );
     */
    acceptAgreement(mode: string, identity: string, brief: string, options: AgreementAcceptOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    getUserAgreement(mode: string, identity: string, brief: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listUserAgreements(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    cancelAgreement(mode: string, identity: string, brief: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    requestAgreementCancellation(mode: string, identity: string, brief: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    revokeAllAgreements(brief: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listProcessingActivities(requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Creates a new processing activity
     * @param {ProcessingActivityOptions} options - The processing activity options
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} The created processing activity
     */
    createProcessingActivity(options: ProcessingActivityOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Updates an existing processing activity
     * @param {string} activity - Current activity identifier
     * @param {ProcessingActivityUpdateOptions} options - The processing activity update options
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} The updated processing activity
     */
    updateProcessingActivity(activity: string, options: ProcessingActivityUpdateOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Deletes a processing activity
     * @param {string} activity - Activity identifier to delete
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} The deletion result
     */
    deleteProcessingActivity(activity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Links a processing activity to a legal basis
     * @param {string} activity - Activity identifier
     * @param {string} brief - Legal basis brief identifier
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} The linking result
     */
    linkProcessingActivityToLegalBasis(activity: string, brief: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Unlinks a processing activity from a legal basis
     * @param {string} activity - Activity identifier
     * @param {string} brief - Legal basis brief identifier
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} The unlinking result
     */
    unlinkProcessingActivityFromLegalBasis(activity: string, brief: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    createGroup(options: GroupOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    getGroup(groupref: string | number, requestMetadata?: RequestMetadata | null): Promise<any>;
    listAllGroups(requestMetadata?: RequestMetadata | null): Promise<any>;
    listUserGroups(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    updateGroup(groupid: number, options: GroupOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteGroup(groupref: string | number, requestMetadata?: RequestMetadata | null): Promise<any>;
    removeUserFromGroup(mode: string, identity: string, groupref: string | number, requestMetadata?: RequestMetadata | null): Promise<any>;
    addUserToGroup(mode: string, identity: string, groupref: string | number, roleref?: string | number | null, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Creates a token for sensitive data like credit card numbers
     * @param {string} tokentype - Type of token (e.g., 'creditcard') or 'email'
     * @param {string} record - The sensitive data to tokenize
     * @param {TokenOptions} [options] - Optional parameters for token creation
     * @param {RequestMetadata} [requestMetadata] - Optional request metadata
     * @returns {Promise<Object>} The created token information
     * @example
     * // Create a tagged token with expiration
     * const token = await api.createToken('creditcard', '1234567890', {
     *   slidingtime: '1d',
     *   finaltime: '10d',
     *   unique: true,
     *   tags: ['payments', 'eu']
     * });
     */
    createToken(tokentype: string, record: string, options?: TokenOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Creates multiple tokens in bulk for sensitive data
     * @param {Array<Object>} records - Array of records to tokenize, each containing tokentype and record
     * @param {TokenOptions} [options] - Optional parameters for token creation
     * @param {RequestMetadata} [requestMetadata] - Optional request metadata
     * @returns {Promise<Object>} The created tokens information
     * @example
     * // Create multiple tokens with expiration
     * const tokens = await api.createTokensBulk([
     *   { tokentype: 'creditcard', record: '1234567890' },
     *   { tokentype: 'creditcard', record: '0987654321' }
     * ], {
     *   slidingtime: '1d',
     *   finaltime: '10d',
     *   unique: true
     * });
     */
    createTokensBulk(records: any[], options?: TokenOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    getToken(token: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteToken(token: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    addTokenTags(token: string, tags: string[] | string, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteTokenTags(token: string, tags: string[] | string, requestMetadata?: RequestMetadata | null): Promise<any>;
    renameTokenTag(token: string, tag: string, newtag: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listUserAuditEvents(mode: string, identity: string, offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    getAuditEvent(auditeventuuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Creates a new tenant
     * @param {TenantOptions} options - Tenant creation options
     * @param {RequestMetadata} [requestMetadata] - Optional request metadata
     * @returns {Promise<Object>} The created tenant information
     * @example
     * // Create a tenant with organization and contact email
     * const tenant = await api.createTenant({
     *   tenantname: 'My Company',
     *   tenantorg: 'My Company',
     *   email: 'contact@mycompany.com'
     * });
     */
    createTenant(options: TenantOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    getTenant(tenantid: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    updateTenant(tenantid: number, options: TenantOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteTenant(tenantid: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    listTenants(offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    createRole(options: RoleOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    updateRole(roleid: string | number, options: RoleOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    linkPolicy(roleref: string | number, policyref: string | number, requestMetadata?: RequestMetadata | null): Promise<any>;
    createPolicy(options: PolicyOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    updatePolicy(policyid: string | number, options: PolicyOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    getPolicy(policyref: string | number, requestMetadata?: RequestMetadata | null): Promise<any>;
    listPolicies(requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkListUnlock(requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkListUsers(unlockuuid: string, users: Array<{
        mode: string;
        identity: string;
    }>, requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkListAllUsers(unlockuuid: string, offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkListGroupUsers(unlockuuid: string, groupref: string | number, offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkListAllUserRequests(unlockuuid: string, offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkListAllAuditEvents(unlockuuid: string, offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Lists files carrying a tag, across all users in the tenant
     * @param unlockuuid - UUID from bulk list unlock
     * @param tag - The tag to filter on. A single tag only.
     * @param offset - Offset for pagination
     * @param limit - Limit for pagination
     * @param requestMetadata - Additional metadata to include with the request
     * @returns The matching files, each with its owner token
     */
    bulkListFilesByTag(unlockuuid: string, tag: string, offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkListTokens(unlockuuid: string, tokens: string[], requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkListTokensByTag(unlockuuid: string, tag: string, offset?: number, limit?: number, requestMetadata?: RequestMetadata | null): Promise<any>;
    bulkDeleteTokens(unlockuuid: string, tokens: string[], requestMetadata?: RequestMetadata | null): Promise<any>;
    upsertSession(sessionuuid: string, sessiondata: any, options?: BasicOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteSession(sessionuuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    listUserSessions(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    getSession(sessionuuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    getUIConf(): Promise<any>;
    getUserProfiles(mode: string, identity: string, unlockuuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    searchUserProfiles(identity: string, unlockuuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    deleteUserProfiles(mode: string, identity: string, unlockuuid: string, tenantref?: string | number | null, requestMetadata?: RequestMetadata | null): Promise<any>;
    restoreUserProfile(token: string, unlockuuid: string, tenantref: string | number, requestMetadata?: RequestMetadata | null): Promise<any>;
    getUserHTMLReport(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    getUserReport(mode: string, identity: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Gets system statistics
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} System statistics
     *
     * Response format:
     * {
     *   "status": "ok",
     *   "stats": {
     *     "numusers": 123,      // Total number of users in the system
     *     "numtenants": 123,    // Total number of tenants
     *     "numtokens": 123,     // Total number of tokens
     *     "numsessions": 123    // Total number of active sessions
     *   }
     * }
     */
    getSystemStats(requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Generates a wrapping key from three Shamir's Secret Sharing keys
     * @param {string} key1 - First Shamir secret sharing key
     * @param {string} key2 - Second Shamir secret sharing key
     * @param {string} key3 - Third Shamir secret sharing key
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} Generated wrapping key
     *
     * Response format:
     * {
     *   "status": "ok",
     *   "wrappingkey": "generated-wrapping-key-value"
     * }
     */
    generateWrappingKey(key1: string, key2: string, key3: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    setLicenseKey(licensekey: string, requestMetadata?: RequestMetadata | null): Promise<any>;
    parsePrometheusMetrics(metricsText: string): Promise<any>;
    getSystemMetrics(requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Creates a shared record for a user
     * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
     * @param {string} identity - User's identifier corresponding to the mode
     * @param {SharedRecordOptions} [options] - Optional parameters for shared record creation
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} The created shared record information
     * @example
     * // Create a shared record with specific fields
     * const sharedRecord = await api.createSharedRecord('email', 'user@example.com', {
     *   fields: 'name,email',
     *   partner: 'partner-org',
     *   appname: 'myapp',
     *   finaltime: '100d'
     * });
     */
    createSharedRecord(mode: string, identity: string, options?: SharedRecordOptions, requestMetadata?: RequestMetadata | null): Promise<any>;
    /**
     * Gets a shared record by its UUID
     * @param {string} recorduuid - UUID of the shared record to retrieve
     * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
     * @returns {Promise<Object>} The shared record information
     * @example
     * // Get a shared record by UUID
     * const sharedRecord = await api.getSharedRecord('123e4567-e89b-12d3-a456-426614174000');
     */
    getSharedRecord(recorduuid: string, requestMetadata?: RequestMetadata | null): Promise<any>;
}
export default DatabunkerproAPI;
declare global {
    interface Window {
        DatabunkerproAPI: typeof DatabunkerproAPI;
    }
}
