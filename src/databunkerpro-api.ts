interface RequestOptions {
  method: string;
  headers: {
    [key: string]: string;
  };
  body?: string;
}

interface RequestMetadata {
  [key: string]: any;
}

interface BasicOptions {
  finaltime?: string;    // Absolute expiration time (unix timestamp or '1d', '1h', '1m'
  slidingtime?: string;  // Sliding time period (e.g., '1d', '1h')
}

interface FileOptions {
  mimetype?: string;            // MIME type of the file
  tags?: string[] | string;     // Tags to attach. Lowercased and de-duplicated by the server;
                                // each must match ^[a-z0-9][a-z0-9._-]{0,49}$, at most 16 kept.
  finaltime?: string;           // Absolute expiration time
  slidingtime?: string;         // Sliding retention window (e.g. '30d')
}

interface FileSelector {
  fileuuid?: string;            // UUID of the file
  filename?: string;            // Name of the file; the newest match is returned
  tag?: string;                 // Tag of the file; the newest match is returned
  full?: boolean;               // Also return the content, base64-encoded in filedata
}

interface LegalBasisOptions {
  brief: string;           // Unique identifier for the legal basis
  status?: string;         // Status of the legal basis (e.g., 'active', 'inactive')
  module?: string;         // Module this legal basis belongs to
  fulldesc?: string;       // Full description of the legal basis
  shortdesc?: string;      // Short description of the legal basis
  basistype?: string;      // Type of legal basis (e.g., 'consent', 'contract', 'legitimate_interest')
  requiredmsg?: string;    // Required message to display to users
  requiredflag?: boolean;  // Whether this legal basis is required
}

interface LegalBasisUpdateOptions {
  status?: string;         // Status of the legal basis (e.g., 'active', 'inactive')
  module?: string;         // Module this legal basis belongs to
  fulldesc?: string;       // Full description of the legal basis
  shortdesc?: string;      // Short description of the legal basis
  basistype?: string;      // Type of legal basis (e.g., 'consent', 'contract', 'legitimate_interest')
  requiredmsg?: string;    // Required message to display to users
  requiredflag?: boolean;  // Whether this legal basis is required
}

interface AgreementAcceptOptions {
  agreementmethod?: string;  // Method used for agreement acceptance
  referencecode?: string;    // Reference code for the agreement
  starttime?: string;        // Start time for the agreement
  finaltime?: string;        // Expiration time for the agreement
  status?: string;           // Current status of the agreement
  lastmodifiedby?: string;   // User who last modified the agreement
}

interface UserOptions {
  groupname?: string | number;  // Name or ID of the group to assign the user to
  groupid?: number;             // ID of the group to assign the user to
  rolename?: string | number;   // Name or ID of the role to assign to the user
  roleid?: number;              // ID of the role to assign to the user
  slidingtime?: string;         // Sliding time period for user data retention
  finaltime?: string;           // Absolute expiration time for user data
}

interface SharedRecordOptions {
  fields?: string;  // A string containing names of fields to share separated by commas
  partner?: string; // It is used as a reference to partner name. It is not enforced.
  appname?: string; // If defined, shows fields from the user app record instead of user profile
  finaltime?: string; // Expiration time for the shared record
}

interface ProcessingActivityUpdateOptions {
  newactivity?: string;   // New activity identifier
  title?: string;         // Title of the processing activity
  script?: string;        // Script or description of the processing activity
  fulldesc?: string;      // Full description of the processing activity
  applicableto?: string;  // What this activity applies to
}

interface TenantOptions {
  tenantname: string;  // Name of the tenant
  tenantorg: string;   // Organization name
  email: string;       // Email address for tenant contact
}

interface ProcessingActivityOptions {
  activity: string;      // Unique identifier for the processing activity
  title?: string;        // Title of the processing activity
  script?: string;       // Script or description of the processing activity
  fulldesc?: string;     // Full description of the processing activity
  applicableto?: string; // What this activity applies to
}

interface GroupOptions {
  groupname: string;   // Name of the group
  grouptype?: string;  // Type of the group
  groupdesc?: string;  // Description of the group
}

interface RoleOptions {
  rolename: string;   // Name of the role
  roledesc?: string;  // Description of the role
}

interface TokenOptions {
  unique?: boolean;     // Whether to create a unique token for each request
  slidingtime?: string; // Time period for token validity (e.g., '1d', '1h')
  finaltime?: string;   // Absolute expiration time for the token
  tags?: string[] | string; // Tags to attach to the token
}

interface PatchOperation {
  op: string;    // Operation type (e.g., 'add', 'replace', 'remove')
  path: string;  // JSON path to the field to modify
  value?: any;   // New value for the field
}

interface PolicyOptions {
  policyname: string;   // Name of the policy
  policydesc?: string;  // Description of the policy
  policy: any;          // Policy configuration object
}

interface PolicyUpdateOptions {
  policyname?: string;  // New name of the policy
  policydesc?: string;  // New description of the policy
  policy: any;          // Updated policy configuration object
}


export class DatabunkerproAPI {
  private baseURL: string;
  private xBunkerToken: string;
  private xBunkerTenant: string;

  constructor(baseURL: string, xBunkerToken: string = '', xBunkerTenant: string = '') {
    this.baseURL = baseURL;
    this.xBunkerToken = xBunkerToken;
    this.xBunkerTenant = xBunkerTenant;
  }

  private async makeRequest(endpoint: string, data: any = null, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const headers: { [key: string]: string } = {
      'Content-Type': 'application/json',
    };
    if (this.xBunkerToken) {
      headers['X-Bunker-Token'] = this.xBunkerToken;
    }
    if (this.xBunkerTenant) {
      headers['X-Bunker-Tenant'] = this.xBunkerTenant;
    }

    const options: RequestOptions = {
      method: 'POST',
      headers,
    };

    if (data || requestMetadata) {
      const bodyData = data ? { ...data } : {};
      if (requestMetadata) {
        bodyData.request_metadata = requestMetadata;
      }
      options.body = JSON.stringify(bodyData);
    }

    const url = `${this.baseURL}/v2/${endpoint}`;
    //console.log("Loading URL: " + url);
    try {
      const response = await fetch(url, options);
      const result = await response.json();

      if (!response.ok) {
        if (result.status) {
          return result;
        } else {
          throw new Error(result.message || 'API request failed');
        }
      }

      return result;
    } catch (error) {
      console.error('Error making request:', error);
      //throw error;
    }
  }

  async rawRequest(endpoint: string, data: any = null, requestMetadata: RequestMetadata | null = null): Promise<Blob> {
    const headers: { [key: string]: string } = {
      'Content-Type': 'application/json',
    };
    if (this.xBunkerToken) {
      headers['X-Bunker-Token'] = this.xBunkerToken;
    }

    const options: RequestOptions = {
      method: 'POST',
      headers,
    };

    if (data || requestMetadata) {
      const bodyData = data ? { ...data } : {};
      if (requestMetadata) {
        bodyData.request_metadata = requestMetadata;
      }
      options.body = JSON.stringify(bodyData);
    }

    const response = await fetch(`${this.baseURL}/v2/${endpoint}`, options);
    const result = await response.blob();

    return result;
  }

  // User Management
  async createUser(profile: any, options: UserOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { profile };
    // Handle groupname/groupid
    if (options.groupname) {
      // Check if groupname is actually a numeric id
      if (Number.isInteger(Number(options.groupname))) {
        data.groupid = Number(options.groupname);
      } else {
        data.groupname = options.groupname;
      }
    } else if (options.groupid) {
      data.groupid = Number(options.groupid);
    }
    // Handle rolename/roleid
    if (options.rolename) {
      // Check if rolename is actually a numeric id
      if (Number.isInteger(Number(options.rolename))) {
        data.roleid = Number(options.rolename);
      } else {
        data.rolename = options.rolename;
      }
    } else if (options.roleid) {
      data.roleid = Number(options.roleid);
    }
    // Handle time parameters
    if (options.slidingtime) {
      data.slidingtime = options.slidingtime;
    }
    if (options.finaltime) {
      data.finaltime = options.finaltime;
    }
    return this.makeRequest('UserCreate', data, requestMetadata);
  }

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
  async createUsersBulk(records: any[], options: BasicOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = {
      records: records.map(record => {
        const userData: any = { profile: record.profile };
        // Handle groupname/groupid
        if (record.groupname) {
          if (Number.isInteger(Number(record.groupname))) {
            userData.groupid = Number(record.groupname);
          } else {
            userData.groupname = record.groupname;
          }
        } else if (record.groupid) {
          userData.groupid = Number(record.groupid);
        }
        // Handle rolename/roleid
        if (record.rolename) {
          if (Number.isInteger(Number(record.rolename))) {
            userData.roleid = Number(record.rolename);
          } else {
            userData.rolename = record.rolename;
          }
        } else if (record.roleid) {
          userData.roleid = Number(record.roleid);
        }
        return userData;
      })
    };

    // Add global time options if provided
    if (options.finaltime) {
      data.finaltime = options.finaltime;
    }
    if (options.slidingtime) {
      data.slidingtime = options.slidingtime;
    }

    return this.makeRequest('UserCreateBulk', data, requestMetadata);
  }

  async getUser(mode: string, identity: string, version: number | null = null, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity };
    if (version !== null) {
      data.version = version;
    }
    return this.makeRequest('UserGet', data, requestMetadata);
  }

  async updateUser(mode: string, identity: string, profile: any, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserUpdate', { mode, identity, profile }, requestMetadata);
  }

  async requestUserUpdate(mode: string, identity: string, profile: any, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserUpdateRequest', { mode, identity, profile }, requestMetadata);
  }

  async patchUser(mode: string, identity: string, patch: PatchOperation[], requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserPatch', { mode, identity, patch }, requestMetadata);
  }

  async requestUserPatch(mode: string, identity: string, patch: PatchOperation[], requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserPatchRequest', { mode, identity, patch }, requestMetadata);
  }

  async deleteUser(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserDelete', { mode, identity }, requestMetadata);
  }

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
  async deleteUsersBulk(users: Array<{mode: string, identity: string}>, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { users };
    return this.makeRequest('UserDeleteBulk', data, requestMetadata);
  }

  async requestUserDeletion(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserDeleteRequest', { mode, identity }, requestMetadata);
  }

  async searchUser(identity: string, unlockuuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { identity, unlockuuid };
    return this.makeRequest('UserSearch', data, requestMetadata);
  }

  async listUserVersions(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity };
    return this.makeRequest('UserListVersions', data, requestMetadata);
  }

  // User Authentication
  async preloginUser(mode: string, identity: string, code: string, captchacode: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserPrelogin', { mode, identity, code, captchacode }, requestMetadata);
  }

  async loginUser(mode: string, identity: string, smscode: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserLogin', { mode, identity, smscode }, requestMetadata);
  }

  async createCaptcha(requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('CaptchaCreate', null, requestMetadata);
  }

  // Create user API Access Token
  /**
   * Creates an access token for a user
   * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
   * @param {string} identity - User's identifier corresponding to the mode
   * @param {BasicOptions} [options] - Optional parameters for token creation
   * @param {RequestMetadata} [requestMetadata] - Optional request metadata
   * @returns {Promise<Object>} The created token information
   */
  async createUserXToken(mode: string, identity: string, options: BasicOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, ...options };
    return this.makeRequest('XTokenCreateForUser', data, requestMetadata);
  }

  /**
   * Creates an access token for a role
   * @param {string|number} roleref - Role ID or name
   * @param {BasicOptions} [options] - Optional parameters for token creation
   * @param {RequestMetadata} [requestMetadata] - Optional request metadata
   * @returns {Promise<Object>} The created token information
   */
  async createRoleXToken(roleref: string | number, options: BasicOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { ...options };
    if (Number.isInteger(Number(roleref))) {
      data.roleid = Number(roleref);
    } else {
      data.rolename = roleref;
    }
    return this.makeRequest('XTokenCreateForRole', data, requestMetadata);
  }

  // User Request Management
  async getUserRequest(requestuuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('UserRequestGet', { requestuuid }, requestMetadata);
  }

  async listUserRequests(mode: string, identity: string, offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, offset, limit }
    return this.makeRequest('UserRequestListUserRequests', data, requestMetadata);
  }

  /**
   * Cancels a user request
   * @param {string} requestuuid - UUID of the request to cancel
   * @param {Object} [options={}] - Optional parameters for cancellation
   * @param {string} [options.reason] - Reason for cancellation
   * @param {Object} [requestMetadata=null] - Optional request metadata
   * @returns {Promise<Object>} The cancellation result
   */
  async cancelUserRequest(requestuuid: string, options: any = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { requestuuid };
    if (options.reason) {
      data.reason = options.reason;
    }
    return this.makeRequest('UserRequestCancel', data, requestMetadata);
  }

  async approveUserRequest(requestuuid: string, options: any = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { requestuuid };
    if (options.reason) {
      data.reason = options.reason;
    }
    return this.makeRequest('UserRequestApprove', data, requestMetadata);
  }

  // App Data Management
  async createAppData(mode: string, identity: string, appname: string, appdata: any, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, appname, appdata };
    return this.makeRequest('AppdataCreate', data, requestMetadata);
  }

  async getAppData(mode: string, identity: string, appname: string, version: number | null = null, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity, appname };
    if (version !== null) {
      data.version = version;
    }
    return this.makeRequest('AppdataGet', data, requestMetadata);
  }

  async updateAppData(mode: string, identity: string, appname: string, appdata: any, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, appname, appdata };
    return this.makeRequest('AppdataUpdate', data, requestMetadata);
  }

  async requestAppDataUpdate(mode: string, identity: string, appname: string, appdata: any, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, appname, appdata };
    return this.makeRequest('AppdataUpdateRequest', data, requestMetadata);
  }

  async listAppDataNames(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('AppdataListUserAppNames', { mode, identity }, requestMetadata);
  }

  async deleteAppData(mode: string, identity: string, appname: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, appname };
    return this.makeRequest('AppdataDelete', data, requestMetadata);
  }

  async listAppDataVersions(mode: string, identity: string, appname: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, appname };
    return this.makeRequest('AppdataListVersions', data, requestMetadata);
  }

  async listAppNames(requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('AppdataListAppNames', null, requestMetadata);
  }

  // File Storage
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
  async createFile(mode: string, identity: string, filename: string, filedata: string, options: FileOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity, filename, filedata };
    for (const key of ['mimetype', 'tags', 'slidingtime', 'finaltime'] as const) {
      if (options[key] !== undefined) {
        data[key] = options[key];
      }
    }
    return this.makeRequest('FileCreate', data, requestMetadata);
  }

  /**
   * Gets a user file, selected by fileuuid, filename or tag
   * @param mode - User identification mode
   * @param identity - User's identifier corresponding to the mode
   * @param options - Selection options; one of fileuuid, filename or tag is required
   * @param requestMetadata - Additional metadata to include with the request
   * @returns The file metadata, and its content with full
   */
  async getFile(mode: string, identity: string, options: FileSelector = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity };
    for (const key of ['fileuuid', 'filename', 'tag', 'full'] as const) {
      if (options[key] !== undefined) {
        data[key] = options[key];
      }
    }
    return this.makeRequest('FileGet', data, requestMetadata);
  }

  /**
   * Downloads a user file as a Blob, suitable for a browser download link
   * @param mode - User identification mode
   * @param identity - User's identifier corresponding to the mode
   * @param fileuuid - UUID of the file
   * @param requestMetadata - Additional metadata to include with the request
   * @returns The decrypted file content
   */
  async downloadFile(mode: string, identity: string, fileuuid: string, requestMetadata: RequestMetadata | null = null): Promise<Blob> {
    const data = { mode, identity, fileuuid };
    return this.rawRequest('FileDownload', data, requestMetadata);
  }

  /**
   * Lists the metadata of files owned by a user
   * @param mode - User identification mode
   * @param identity - User's identifier corresponding to the mode
   * @param tag - Return only files carrying this tag. A single tag only.
   * @param requestMetadata - Additional metadata to include with the request
   * @returns The list of files, each with its tags
   */
  async listUserFiles(mode: string, identity: string, tag: string | null = null, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity };
    if (tag !== null) {
      data.tag = tag;
    }
    return this.makeRequest('FileListUserFiles', data, requestMetadata);
  }

  async addFileTags(mode: string, identity: string, fileuuid: string, tags: string[] | string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, fileuuid, tags };
    return this.makeRequest('FileAddTags', data, requestMetadata);
  }

  async deleteFileTags(mode: string, identity: string, fileuuid: string, tags: string[] | string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, fileuuid, tags };
    return this.makeRequest('FileDeleteTags', data, requestMetadata);
  }

  async renameFileTag(mode: string, identity: string, fileuuid: string, tag: string, newtag: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, fileuuid, tag, newtag };
    return this.makeRequest('FileRenameTag', data, requestMetadata);
  }

  async deleteFile(mode: string, identity: string, fileuuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, fileuuid };
    return this.makeRequest('FileDelete', data, requestMetadata);
  }

  // Legal Basis Management
  async createLegalBasis(options: LegalBasisOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {
      brief: options.brief,
      status: options.status,
      module: options.module,
      fulldesc: options.fulldesc,
      shortdesc: options.shortdesc,
      basistype: options.basistype,
      requiredmsg: options.requiredmsg,
      requiredflag: options.requiredflag
    };
    return this.makeRequest('LegalBasisCreate', data, requestMetadata);
  }

  async updateLegalBasis(brief: string, options: LegalBasisUpdateOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { brief, ...options };
    return this.makeRequest('LegalBasisUpdate', data, requestMetadata);
  }

  async deleteLegalBasis(brief: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('LegalBasisDelete', { brief }, requestMetadata);
  }

  async listAgreements(requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('LegalBasisListAgreements', null, requestMetadata);
  }

  // Agreement Management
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
  async acceptAgreement(mode: string, identity: string, brief: string, options: AgreementAcceptOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity, brief };
    if (options.agreementmethod) {
      data.agreementmethod = options.agreementmethod;
    }
    if (options.lastmodifiedby) {
      data.lastmodifiedby = options.lastmodifiedby;
    }
    if (options.referencecode) {
      data.referencecode = options.referencecode;
    }
    if (options.starttime) {
      data.starttime = options.starttime;
    }
    if (options.finaltime) {
      data.finaltime = options.finaltime;
    }
    if (options.status) {
      data.status = options.status;
    }
    return this.makeRequest('AgreementAccept', data, requestMetadata);
  }

  async getUserAgreement(mode: string, identity: string, brief: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, brief };
    return this.makeRequest('AgreementGet', data, requestMetadata);
  }

  async listUserAgreements(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity };
    return this.makeRequest('AgreementListUserAgreements', data, requestMetadata);
  }

  async cancelAgreement(mode: string, identity: string, brief: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, brief };
    return this.makeRequest('AgreementCancel', data, requestMetadata);
  }

  async requestAgreementCancellation(mode: string, identity: string, brief: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, brief };
    return this.makeRequest('AgreementCancelRequest', data, requestMetadata);
  }

  async revokeAllAgreements(brief: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('AgreementRevokeAll', { brief }, requestMetadata);
  }

  // Processing Activity Management
  async listProcessingActivities(requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('ProcessingActivityListActivities', null, requestMetadata);
  }

  /**
   * Creates a new processing activity
   * @param {ProcessingActivityOptions} options - The processing activity options
   * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
   * @returns {Promise<Object>} The created processing activity
   */
  async createProcessingActivity(options: ProcessingActivityOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {
      activity: options.activity,
      title: options.title,
      script: options.script,
      fulldesc: options.fulldesc,
      applicableto: options.applicableto
    };
    return this.makeRequest('ProcessingActivityCreate', data, requestMetadata);
  }

  /**
   * Updates an existing processing activity
   * @param {string} activity - Current activity identifier
   * @param {ProcessingActivityUpdateOptions} options - The processing activity update options
   * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
   * @returns {Promise<Object>} The updated processing activity
   */
  async updateProcessingActivity(activity: string, options: ProcessingActivityUpdateOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { activity, ...options };
    return this.makeRequest('ProcessingActivityUpdate', data, requestMetadata);
  }

  /**
   * Deletes a processing activity
   * @param {string} activity - Activity identifier to delete
   * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
   * @returns {Promise<Object>} The deletion result
   */
  async deleteProcessingActivity(activity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('ProcessingActivityDelete', { activity }, requestMetadata);
  }

  /**
   * Links a processing activity to a legal basis
   * @param {string} activity - Activity identifier
   * @param {string} brief - Legal basis brief identifier
   * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
   * @returns {Promise<Object>} The linking result
   */
  async linkProcessingActivityToLegalBasis(activity: string, brief: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { activity, brief };
    return this.makeRequest('ProcessingActivityLinkLegalBasis', data, requestMetadata);
  }

  /**
   * Unlinks a processing activity from a legal basis
   * @param {string} activity - Activity identifier
   * @param {string} brief - Legal basis brief identifier
   * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
   * @returns {Promise<Object>} The unlinking result
   */
  async unlinkProcessingActivityFromLegalBasis(activity: string, brief: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { activity, brief };
    return this.makeRequest('ProcessingActivityUnlinkLegalBasis', data, requestMetadata);
  }

  // Group Management
  async createGroup(options: GroupOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {
      groupname: options.groupname,
      groupdesc: options.groupdesc,
      grouptype: options.grouptype,
    };
    return this.makeRequest('GroupCreate', data, requestMetadata);
  }

  async getGroup(groupref: string | number, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = {};
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    return this.makeRequest('GroupGet', data, requestMetadata);
  }

  async listAllGroups(requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('GroupListAllGroups', null, requestMetadata);
  }

  async listUserGroups(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('GroupListUserGroups', { mode, identity }, requestMetadata);
  }

  async updateGroup(groupid: number, options: GroupOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { groupid, ...options };
    return this.makeRequest('GroupUpdate', data, requestMetadata);
  }

  async deleteGroup(groupref: string | number, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = {};
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    return this.makeRequest('GroupDelete', data, requestMetadata);
  }

  async removeUserFromGroup(mode: string, identity: string, groupref: string | number, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity };
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    return this.makeRequest('GroupDeleteUser', data, requestMetadata);
  }

  async addUserToGroup(mode: string, identity: string, groupref: string | number, roleref: string | number | null = null, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity };
    // Check if groupref is an integer (group ID) or string (group name)
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    if (roleref) {
      // Check if roleref is an integer (role ID) or string (role name)
      if (Number.isInteger(Number(roleref))) {
        data.roleid = Number(roleref);
      } else {
        data.rolename = roleref;
      }
    }
    return this.makeRequest('GroupAddUser', data, requestMetadata);
  }

  // Token Management (for example for credit cards)
  /**
   * Creates a token for sensitive data like credit card numbers
   * @param {string} tokentype - Type of token (e.g., 'creditcard') or 'email'
   * @param {string} record - The sensitive data to tokenize
   * @param {TokenOptions} [options] - Optional parameters for token creation
   * @param {RequestMetadata} [requestMetadata] - Optional request metadata
   * @returns {Promise<Object>} The created token information
   * @example
   * // Create a token with expiration
   * const token = await api.createToken('creditcard', '1234567890', {
   *   slidingtime: '1d',
   *   finaltime: '10d',
   *   unique: true
   * });
   */
  async createToken(tokentype: string, record: string, options: TokenOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {tokentype, record, ...options};
    return this.makeRequest('TokenCreate', data, requestMetadata);
  }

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
  async createTokensBulk(records: any[], options: TokenOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {records, ...options};
    return this.makeRequest('TokenCreateBulk', data, requestMetadata);
  }

  async getToken(token: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('TokenGet', { token }, requestMetadata);
  }

  async deleteToken(token: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('TokenDelete', { token }, requestMetadata);
  }

  async addTokenTags(token: string, tags: string[] | string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('TokenAddTags', { token, tags }, requestMetadata);
  }

  async deleteTokenTags(token: string, tags: string[] | string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('TokenDeleteTags', { token, tags }, requestMetadata);
  }

  async renameTokenTag(token: string, tag: string, newtag: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('TokenRenameTag', { token, tag, newtag }, requestMetadata);
  }

  // Audit Management
  async listUserAuditEvents(mode: string, identity: string, offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { mode, identity, offset, limit }
    return this.makeRequest('AuditListUserEvents', data, requestMetadata);
  }

  async getAuditEvent(auditeventuuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('AuditGetEvent', { auditeventuuid }, requestMetadata);
  }

  // Tenant Management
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
  async createTenant(options: TenantOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {
      tenantname: options.tenantname,
      tenantorg: options.tenantorg,
      email: options.email
    };
    return this.makeRequest('TenantCreate', data, requestMetadata);
  }

  async getTenant(tenantid: number, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('TenantGet', { tenantid }, requestMetadata);
  }

  async updateTenant(tenantid: number, options: TenantOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { tenantid, ...options };
    return this.makeRequest('TenantUpdate', data, requestMetadata);
  }

  async deleteTenant(tenantid: number, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {tenantid};
    return this.makeRequest('TenantDelete', data, requestMetadata);
  }

  async listTenants(offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { offset, limit };
    return this.makeRequest('TenantListTenants', data, requestMetadata);
  }

  // Role Management
  async createRole(options: RoleOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {
      rolename: options.rolename,
      roledesc: options.roledesc,
    };
    return this.makeRequest('RoleCreate', data, requestMetadata);
  }

  async updateRole(roleid: string | number, options: RoleOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { ...options};
    if (Number.isInteger(Number(roleid))) {
      data.roleid = Number(roleid);
    } else {
      data.rolename = roleid;
    }
    return this.makeRequest('RoleUpdate', data, requestMetadata);
  }

  async linkPolicy(roleref: string | number, policyref: string | number, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = {};
    if (Number.isInteger(Number(roleref))) {
      data.roleid = Number(roleref);
    } else {
      data.rolename = roleref;
    }
    if (Number.isInteger(Number(policyref))) {
      data.policyid = Number(policyref);
    } else {
      data.policyname = policyref;
    }
    return this.makeRequest('RoleLinkPolicy', data, requestMetadata);
  }

  // Policy Management
  async createPolicy(options: PolicyOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { 
      policyname: options.policyname,
      policydesc: options.policydesc,
      policy: options.policy
    };
    return this.makeRequest('PolicyCreate', data, requestMetadata);
  }

  async updatePolicy(policyid: string | number, options: PolicyOptions, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { ...options };
    if (Number.isInteger(Number(policyid))) {
      data.policyid = Number(policyid);
    } else {
      data.policyname = policyid;
    }
    return this.makeRequest('PolicyUpdate', data, requestMetadata);
  }

  async getPolicy(policyref: string | number, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = {};
    if (Number.isInteger(Number(policyref))) {
      data.policyid = Number(policyref);
    } else {
      data.policyname = policyref;
    }
    return this.makeRequest('PolicyGet', data, requestMetadata);
  }

  async listPolicies(requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('PolicyListAllPolicies', null, requestMetadata);
  }

  // Bulk Operations
  async bulkListUnlock(requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('BulkListUnlock', null, requestMetadata);
  }

  async bulkListUsers(unlockuuid: string, users: Array<{mode: string, identity: string}>, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { unlockuuid, users };
    return this.makeRequest('BulkListUsers', data, requestMetadata);
  }

  async bulkListAllUsers(unlockuuid: string, offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { unlockuuid, offset, limit };
    return this.makeRequest('BulkListAllUsers', data, requestMetadata);
  }

  async bulkListGroupUsers(unlockuuid: string, groupref: string | number, offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { unlockuuid, offset, limit };
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    return this.makeRequest('BulkListGroupUsers', data, requestMetadata);
  }

  async bulkListAllUserRequests(unlockuuid: string, offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { unlockuuid, offset, limit };
    return this.makeRequest('BulkListAllUserRequests', data, requestMetadata);
  }

  async bulkListAllAuditEvents(unlockuuid: string, offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { unlockuuid, offset, limit };
    return this.makeRequest('BulkListAllAuditEvents', data, requestMetadata);
  }

  /**
   * Lists files carrying a tag, across all users in the tenant
   * @param unlockuuid - UUID from bulk list unlock
   * @param tag - The tag to filter on. A single tag only.
   * @param offset - Offset for pagination
   * @param limit - Limit for pagination
   * @param requestMetadata - Additional metadata to include with the request
   * @returns The matching files, each with its owner token
   */
  async bulkListFilesByTag(unlockuuid: string, tag: string, offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { unlockuuid, tag, offset, limit };
    return this.makeRequest('BulkListFilesByTag', data, requestMetadata);
  }

  async bulkListTokens(unlockuuid: string, tokens: string[], requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { unlockuuid, tokens };
    return this.makeRequest('BulkListTokens', data, requestMetadata);
  }

  async bulkListTokensByTag(unlockuuid: string, tag: string, offset: number = 0, limit: number = 10, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { unlockuuid, tag, offset, limit };
    return this.makeRequest('BulkListTokensByTag', data, requestMetadata);
  }

  async bulkDeleteTokens(unlockuuid: string, tokens: string[], requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { unlockuuid, tokens };
    return this.makeRequest('BulkDeleteTokens', data, requestMetadata);
  }

  // Session Management
  async upsertSession(sessionuuid: string, sessiondata: any, options: BasicOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { sessionuuid, sessiondata, ...options };
    return this.makeRequest('SessionUpsert', data, requestMetadata);
  }

  async deleteSession(sessionuuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SessionDelete', { sessionuuid }, requestMetadata);
  }

  async listUserSessions(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SessionListUserSessions', { mode, identity }, requestMetadata);
  }

  async getSession(sessionuuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SessionGet', { sessionuuid }, requestMetadata);
  }

  // System Configuration
  async getUIConf(): Promise<any> {
    return this.makeRequest('TenantGetUIConf');
  }

  async getUserProfiles(mode: string, identity: string, unlockuuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SystemGetUserProfiles', { mode, identity, unlockuuid }, requestMetadata);
  }

  async searchUserProfiles(identity: string, unlockuuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SystemSearchUserProfiles', { identity, unlockuuid }, requestMetadata);
  }

  async deleteUserProfiles(mode: string, identity: string, unlockuuid: string, tenantref: string | number | null = null, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { mode, identity, unlockuuid };
    if (tenantref !== null) {
      if (Number.isInteger(Number(tenantref))) {
        data.tenantid = tenantref;
      } else {
        data.tenantname = tenantref;
      }
    }
    return this.makeRequest('SystemDeleteUserProfiles', data, requestMetadata);
  }

  async restoreUserProfile(token: string, unlockuuid: string, tenantref: string | number, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data: any = { token, unlockuuid };
    if (Number.isInteger(Number(tenantref))) {
      data.tenantid = tenantref;
    } else {
      data.tenantname = tenantref;
    }
    return this.makeRequest('SystemRestoreUserProfile', data, requestMetadata);
  }

  async getUserHTMLReport(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SystemGetUserHTMLReport', { mode, identity }, requestMetadata);
  }

  async getUserReport(mode: string, identity: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SystemGetUserReport', { mode, identity }, requestMetadata);
  }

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
  async getSystemStats(requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SystemGetSystemStats', null, requestMetadata);
  }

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
  async generateWrappingKey(key1: string, key2: string, key3: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { key1, key2, key3 };
    return this.makeRequest('SystemGenerateWrappingKey', data, requestMetadata);
  }

  async setLicenseKey(licensekey: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = { licensekey };
    return this.makeRequest('SystemSetLicenseKey', data, requestMetadata);
  }

  async parsePrometheusMetrics(metricsText: string): Promise<any> {
    const lines = metricsText.split('\n');
    const metrics: any = {};
    
    for (const line of lines) {
      // Skip comments and empty lines
      if (line.startsWith('#') || !line.trim()) continue;
      
      // Parse metric line
      const match = line.match(/^([a-zA-Z0-9_]+)(?:{([^}]+)})?\s+([0-9.]+)$/);
      if (match) {
        const [, name, labels, value] = match;
        const metricKey = labels ? `${name}{${labels}}` : name;
        metrics[metricKey] = parseFloat(value);
      }
    }
    return metrics;
  }
  
  async getSystemMetrics(requestMetadata: RequestMetadata | null = null): Promise<any> {
    // call /metrics
    const response = await fetch(this.baseURL + '/metrics');
    const metricsText = await response.text();
    return this.parsePrometheusMetrics(metricsText);
  }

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
  async createSharedRecord(mode: string, identity: string, options: SharedRecordOptions = {}, requestMetadata: RequestMetadata | null = null): Promise<any> {
    const data = {
      mode,
      identity,
      fields: options.fields,
      partner: options.partner,
      appname: options.appname,
      finaltime: options.finaltime
    };
    return this.makeRequest('SharedRecordCreate', data, requestMetadata);
  }

  /**
   * Gets a shared record by its UUID
   * @param {string} recorduuid - UUID of the shared record to retrieve
   * @param {RequestMetadata} [requestMetadata] - Additional metadata to include with the request
   * @returns {Promise<Object>} The shared record information
   * @example
   * // Get a shared record by UUID
   * const sharedRecord = await api.getSharedRecord('123e4567-e89b-12d3-a456-426614174000');
   */
  async getSharedRecord(recorduuid: string, requestMetadata: RequestMetadata | null = null): Promise<any> {
    return this.makeRequest('SharedRecordGet', { recorduuid }, requestMetadata);
  }
}

export default DatabunkerproAPI;
declare global {
  interface Window {
    DatabunkerproAPI: typeof DatabunkerproAPI;
  }
}