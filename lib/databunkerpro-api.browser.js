class DatabunkerproAPI {
  constructor(baseURL, xBunkerToken = '', xBunkerTenant = '') {
    this.baseURL = baseURL;
    this.xBunkerToken = xBunkerToken;
    this.xBunkerTenant = xBunkerTenant;
  }

  async makeRequest(endpoint, data = null, requestMetadata = null) {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (this.xBunkerToken) {
      headers['X-Bunker-Token'] = this.xBunkerToken;
    }
    if (this.xBunkerTenant) {
      headers['X-Bunker-Tenant'] = this.xBunkerTenant;
    }
    const options = {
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

  async rawRequest(endpoint, data = null, requestMetadata = null) {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (this.xBunkerToken) {
      headers['X-Bunker-Token'] = this.xBunkerToken;
    }
    const options = {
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
  async createUser(profile, options = {}, requestMetadata = null) {
    const data = { profile };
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
  async createUsersBulk(records, options = {}, requestMetadata = null) {
    const data = {
      records: records.map(record => {
        const userData = { profile: record.profile };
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

  async getUser(mode, identity, version = null, requestMetadata = null) {
    const data = { mode, identity };
    if (version !== null) {
      data.version = version;
    }
    return this.makeRequest('UserGet', data, requestMetadata);
  }

  async updateUser(mode, identity, profile, requestMetadata = null) {
    const data = { mode, identity, profile };
    return this.makeRequest('UserUpdate', data, requestMetadata);
  }

  async requestUserUpdate(mode, identity, profile, requestMetadata = null) {
    const data = { mode, identity, profile };
    return this.makeRequest('UserUpdateRequest', data, requestMetadata);
  }

  async patchUser(mode, identity, patch, requestMetadata = null) {
    const data = { mode, identity, patch };
    return this.makeRequest('UserPatch', data, requestMetadata);
  }

  async requestUserPatch(mode, identity, patch, requestMetadata = null) {
    const data = { mode, identity, patch };
    return this.makeRequest('UserPatchRequest', data, requestMetadata);
  }

  async deleteUser(mode, identity, requestMetadata = null) {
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
  async deleteUsersBulk(users, requestMetadata = null) {
    const data = { users };
    return this.makeRequest('UserDeleteBulk', data, requestMetadata);
  }

  async requestUserDeletion(mode, identity, requestMetadata = null) {
    return this.makeRequest('UserDeleteRequest', { mode, identity }, requestMetadata);
  }

  async searchUser(identity, unlockuuid, requestMetadata = null) {
    const data = { identity, unlockuuid };
    return this.makeRequest('UserSearch', data, requestMetadata);
  }

  async listUserVersions(mode, identity, requestMetadata = null) {
    const data = { mode, identity };
    return this.makeRequest('UserListVersions', data, requestMetadata);
  }

  // User Authentication
  async preloginUser(mode, identity, code, captchacode, requestMetadata = null) {
    const data = { mode, identity, code, captchacode };
    return this.makeRequest('UserPrelogin', data, requestMetadata);
  }

  async loginUser(mode, identity, smscode, requestMetadata = null) {
    const data = { mode, identity, smscode };
    return this.makeRequest('UserLogin', data, requestMetadata);
  }

  async createCaptcha(requestMetadata = null) {
    return this.makeRequest('CaptchaCreate', null, requestMetadata);
  }

  // Create user API Access Token
  /**
   * Creates an access token for a user
   * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
   * @param {string} identity - User's identifier corresponding to the mode
   * @param {Object} [options={}] - Optional parameters for token creation
   * @param {string} [options.finaltime] - Absolute expiration time for the token
   * @param {string} [options.slidingtime] - Sliding time period for the token
   * @param {Object} [requestMetadata=null] - Optional request metadata
   * @returns {Promise<Object>} The created token information
   */
  async createUserXToken(mode, identity, options = {}, requestMetadata = null) {
    const data = { mode, identity, ...options };
    return this.makeRequest('XTokenCreateForUser', data, requestMetadata);
  }

  /**
   * Creates an access token for a role
   * @param {string|number} roleid - Role ID
   * @param {Object} [options={}] - Optional parameters for token creation
   * @param {string} [options.finaltime] - Absolute expiration time for the token
   * @param {string} [options.slidingtime] - Sliding time period for the token
   * @param {Object} [requestMetadata=null] - Optional request metadata
   * @returns {Promise<Object>} The created token information
   */
  async createRoleXToken(roleref, options = {}, requestMetadata = null) {
    const data = { ...options };
    if (Number.isInteger(Number(roleref))) {
      data.roleid = Number(roleref);
    } else {
      data.rolename = roleref;
    }
    return this.makeRequest('XTokenCreateForRole', data, requestMetadata);
  }

  // User Request Management
  async getUserRequest(requestuuid, requestMetadata = null) {
    return this.makeRequest('UserRequestGet', { requestuuid }, requestMetadata);
  }

  async listUserRequests(mode, identity, offset = 0, limit = 10, requestMetadata = null) {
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
  async cancelUserRequest(requestuuid, options = {}, requestMetadata = null) {
    const data = { requestuuid };
    if (options.reason) {
      data.reason = options.reason;
    }
    return this.makeRequest('UserRequestCancel', data, requestMetadata);
  }

  async approveUserRequest(requestuuid, options = {}, requestMetadata = null) {
    const data = { requestuuid };
    if (options.reason) {
      data.reason = options.reason;
    }
    return this.makeRequest('UserRequestApprove', data, requestMetadata);
  }

  // App Data Management
  async createAppData(mode, identity, appname, appdata, requestMetadata = null) {
    const data = { mode, identity, appname, appdata };
    return this.makeRequest('AppdataCreate', data, requestMetadata);
  }

  async getAppData(mode, identity, appname, version = null, requestMetadata = null) {
    const data = { mode, identity, appname };
    if (version !== null) {
      data.version = version;
    }
    return this.makeRequest('AppdataGet', data, requestMetadata);
  }

  async updateAppData(mode, identity, appname, appdata, requestMetadata = null) {
    const data = { mode, identity, appname, appdata };
    return this.makeRequest('AppdataUpdate', data, requestMetadata);
  }

  async requestAppDataUpdate(mode, identity, appname, appdata, requestMetadata = null) {
    const data = { mode, identity, appname, appdata };
    return this.makeRequest('AppdataUpdateRequest', data, requestMetadata);
  }

  async listAppDataNames(mode, identity, requestMetadata = null) {
    return this.makeRequest('AppdataListUserAppNames', { mode, identity }, requestMetadata);
  }

  async deleteAppData(mode, identity, appname, requestMetadata = null) {
    const data = { mode, identity, appname };
    return this.makeRequest('AppdataDelete', data, requestMetadata);
  }

  async listAppDataVersions(mode, identity, appname, requestMetadata = null) {
    const data = { mode, identity, appname };
    return this.makeRequest('AppdataListVersions', data, requestMetadata);
  }

  async listAppNames(requestMetadata = null) {
    return this.makeRequest('AppdataListAppNames', null, requestMetadata);
  }

  // File Storage
  /**
   * Stores an encrypted file for a user
   * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
   * @param {string} identity - User's identifier corresponding to the mode
   * @param {string} filename - Name of the file
   * @param {string} filedata - File content, base64-encoded
   * @param {Object} [options={}] - Optional parameters
   * @param {string} [options.mimetype] - MIME type of the file
   * @param {Array<string>|string} [options.tags] - Tags to attach. Lowercased and de-duplicated
   *   by the server; each must match ^[a-z0-9][a-z0-9._-]{0,49}$ and at most 16 are kept.
   * @param {string} [options.slidingtime] - Sliding retention window (e.g. '30d')
   * @param {string} [options.finaltime] - Absolute expiration time
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The stored file information, including its fileuuid
   */
  async createFile(mode, identity, filename, filedata, options = {}, requestMetadata = null) {
    const data = { mode, identity, filename, filedata };
    for (const key of ['mimetype', 'tags', 'slidingtime', 'finaltime']) {
      if (options[key] !== undefined) {
        data[key] = options[key];
      }
    }
    return this.makeRequest('FileCreate', data, requestMetadata);
  }

  /**
   * Gets a user file, selected by fileuuid, filename or tag
   * @param {string} mode - User identification mode
   * @param {string} identity - User's identifier corresponding to the mode
   * @param {Object} [options={}] - Selection options
   * @param {string} [options.fileuuid] - UUID of the file
   * @param {string} [options.filename] - Name of the file. The newest match is returned.
   * @param {string} [options.tag] - Tag of the file. The newest match is returned.
   * @param {boolean} [options.full] - Also return the content, base64-encoded in filedata
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The file metadata, and its content with full
   */
  async getFile(mode, identity, options = {}, requestMetadata = null) {
    const data = { mode, identity };
    for (const key of ['fileuuid', 'filename', 'tag', 'full']) {
      if (options[key] !== undefined) {
        data[key] = options[key];
      }
    }
    return this.makeRequest('FileGet', data, requestMetadata);
  }

  /**
   * Downloads a user file as a Blob, suitable for a browser download link
   * @param {string} mode - User identification mode
   * @param {string} identity - User's identifier corresponding to the mode
   * @param {string} fileuuid - UUID of the file
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Blob>} The decrypted file content
   */
  async downloadFile(mode, identity, fileuuid, requestMetadata = null) {
    const data = { mode, identity, fileuuid };
    return this.rawRequest('FileDownload', data, requestMetadata);
  }

  /**
   * Lists the metadata of files owned by a user
   * @param {string} mode - User identification mode
   * @param {string} identity - User's identifier corresponding to the mode
   * @param {string} [tag=null] - Return only files carrying this tag. A single tag only.
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The list of files, each with its tags
   */
  async listUserFiles(mode, identity, tag = null, requestMetadata = null) {
    const data = { mode, identity };
    if (tag !== null) {
      data.tag = tag;
    }
    return this.makeRequest('FileListUserFiles', data, requestMetadata);
  }

  async addFileTags(mode, identity, fileuuid, tags, requestMetadata = null) {
    const data = { mode, identity, fileuuid, tags };
    return this.makeRequest('FileAddTags', data, requestMetadata);
  }

  async deleteFileTags(mode, identity, fileuuid, tags, requestMetadata = null) {
    const data = { mode, identity, fileuuid, tags };
    return this.makeRequest('FileDeleteTags', data, requestMetadata);
  }

  async renameFileTag(mode, identity, fileuuid, tag, newtag, requestMetadata = null) {
    const data = { mode, identity, fileuuid, tag, newtag };
    return this.makeRequest('FileRenameTag', data, requestMetadata);
  }

  async deleteFile(mode, identity, fileuuid, requestMetadata = null) {
    const data = { mode, identity, fileuuid };
    return this.makeRequest('FileDelete', data, requestMetadata);
  }

  // Legal Basis Management
  async createLegalBasis(options, requestMetadata = null) {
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

  async updateLegalBasis(brief, options, requestMetadata = null) {
    const data = { brief, ...options };
    return this.makeRequest('LegalBasisUpdate', data, requestMetadata);
  }

  async deleteLegalBasis(brief, requestMetadata = null) {
    return this.makeRequest('LegalBasisDelete', { brief }, requestMetadata);
  }

  async listAgreements(requestMetadata = null) {
    return this.makeRequest('LegalBasisListAgreements', null, requestMetadata);
  }

  // Agreement Management
  /**
   * Records user's acceptance of a legal basis/agreement
   * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
   * @param {string} identity - User's identifier corresponding to the mode (e.g., email address, phone number)
   * @param {string} brief - Unique identifier of the legal basis/agreement being accepted
   * @param {Object} [options] - Agreement acceptance options
   * @param {string} [options.agreementmethod] - Method of agreement (e.g., 'web-form', 'checkbox', 'signature')
   * @param {string} [options.lastmodifiedby] - Identifier of the person/system that last modified this agreement
   * @param {string} [options.referencecode] - External reference code or identifier for this acceptance
   * @param {string} [options.starttime] - Start time of the agreement validity (ISO 8601 format)
   * @param {string} [options.finaltime] - End time of the agreement validity (ISO 8601 format)
   * @param {string} [options.status] - Status of the agreement (e.g., 'pending', 'active', 'expired')
   * @param {Object} [requestMetadata] - Additional metadata to include with the request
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
  async acceptAgreement(mode, identity, brief, options = {}, requestMetadata = null) {
    const data = { mode, identity, brief };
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

  async getUserAgreement(mode, identity, brief, requestMetadata = null) {
    const data = { mode, identity, brief };
    return this.makeRequest('AgreementGet', data, requestMetadata);
  }

  async listUserAgreements(mode, identity, requestMetadata = null) {
    const data = { mode, identity };
    return this.makeRequest('AgreementListUserAgreements', data, requestMetadata);
  }

  async cancelAgreement(mode, identity, brief, requestMetadata = null) {
    const data = { mode, identity, brief };
    return this.makeRequest('AgreementCancel', data, requestMetadata);
  }

  async requestAgreementCancellation(mode, identity, brief, requestMetadata = null) {
    const data = { mode, identity, brief };
    return this.makeRequest('AgreementCancelRequest', data, requestMetadata);
  }

  async revokeAllAgreements(brief, requestMetadata = null) {
    return this.makeRequest('AgreementRevokeAll', { brief }, requestMetadata);
  }

  // Processing Activity Management
  async listProcessingActivities(requestMetadata = null) {
    return this.makeRequest('ProcessingActivityListActivities', null, requestMetadata);
  }

  /**
   * Creates a new processing activity
   * @param {Object} options - The processing activity options
   * @param {string} options.activity - Unique identifier for the processing activity
   * @param {string} [options.title] - Title of the processing activity
   * @param {string} [options.script] - Script or description of the processing activity
   * @param {string} [options.fulldesc] - Full description of the processing activity
   * @param {string} [options.applicableto] - What this activity applies to
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The created processing activity
   */
  async createProcessingActivity(options, requestMetadata = null) {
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
   * @param {Object} options - The processing activity update options
   * @param {string} [options.newactivity] - New activity identifier
   * @param {string} [options.title] - Title of the processing activity
   * @param {string} [options.script] - Script or description of the processing activity
   * @param {string} [options.fulldesc] - Full description of the processing activity
   * @param {string} [options.applicableto] - What this activity applies to
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The updated processing activity
   */
  async updateProcessingActivity(activity, options, requestMetadata = null) {
    const data = { activity, ...options };
    return this.makeRequest('ProcessingActivityUpdate', data, requestMetadata);
  }

  /**
   * Deletes a processing activity
   * @param {string} activity - Activity identifier to delete
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The deletion result
   */
  async deleteProcessingActivity(activity, requestMetadata = null) {
    return this.makeRequest('ProcessingActivityDelete', { activity }, requestMetadata);
  }

  /**
   * Links a processing activity to a legal basis
   * @param {string} activity - Activity identifier
   * @param {string} brief - Legal basis brief identifier
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The linking result
   */
  async linkProcessingActivityToLegalBasis(activity, brief, requestMetadata = null) {
    const data = { activity, brief };
    return this.makeRequest('ProcessingActivityLinkLegalBasis', data, requestMetadata);
  }

  /**
   * Unlinks a processing activity from a legal basis
   * @param {string} activity - Activity identifier
   * @param {string} brief - Legal basis brief identifier
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The unlinking result
   */
  async unlinkProcessingActivityFromLegalBasis(activity, brief, requestMetadata = null) {
    const data = { activity, brief };
    return this.makeRequest('ProcessingActivityUnlinkLegalBasis', data, requestMetadata);
  }

  // Group Management
  async createGroup(options = {}, requestMetadata = null) {
    const data = {
      groupname: options.groupname,
      groupdesc: options.groupdesc,
      grouptype: options.grouptype,
    };
    return this.makeRequest('GroupCreate', data, requestMetadata);
  }

  async getGroup(groupref, requestMetadata = null) {
    const data = {};
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    return this.makeRequest('GroupGet', data, requestMetadata);
  }

  async listAllGroups(requestMetadata = null) {
    return this.makeRequest('GroupListAllGroups', null, requestMetadata);
  }

  async listUserGroups(mode, identity, requestMetadata = null) {
    return this.makeRequest('GroupListUserGroups', { mode, identity }, requestMetadata);
  }

  async updateGroup(groupid, options = {}, requestMetadata = null) {
    const data = { ...options };
    data.groupid = Number(groupid);
    return this.makeRequest('GroupUpdate', data, requestMetadata);
  }

  async deleteGroup(groupref, requestMetadata = null) {
    const data = {};
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    return this.makeRequest('GroupDelete', data, requestMetadata);
  }

  async removeUserFromGroup(mode, identity, groupref, requestMetadata = null) {
    const data = { mode, identity };
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    return this.makeRequest('GroupDeleteUser', data, requestMetadata);
  }

  /**
   * Adds a user to a group with an optional role
   * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
   * @param {string} identity - User's identifier corresponding to the mode
   * @param {string|number} groupname - Group name or ID to add the user to
   * @param {string|number|null} [rolename=null] - Optional role name or ID to assign to the user in the group
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<any>} The result of adding the user to the group
   */
  async addUserToGroup(mode, identity, groupref, roleref = null, requestMetadata = null) {
    const data = { mode, identity };
    // Check if groupid is an integer (group ID) or string (group name)
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    if (roleref) {
      // Check if rolename is an integer (role ID) or string (role name)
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
   * @param {Object} [options={}] - Optional parameters for token creation
   * @param {string} [options.slidingtime] - Time period for token validity (e.g., '1d', '1h')
   * @param {string} [options.finaltime] - Absolute expiration time for the token
   * @param {boolean} [options.unique] - Whether to create a unique token for each request
   * @param {Object} [requestMetadata=null] - Optional request metadata
   * @returns {Promise<Object>} The created token information
   * @example
   * // Create a token with expiration
   * const token = await api.createToken('creditcard', '1234567890', {
   *   slidingtime: '1d',
   *   finaltime: '10d',
   *   unique: true
   * });
   */
  async createToken(tokentype, record, options = {}, requestMetadata = null) {
    const data = {tokentype, record, ...options};
    return this.makeRequest('TokenCreate', data, requestMetadata);
  }

  /**
   * Creates multiple tokens in bulk for sensitive data
   * @param {Array<Object>} records - Array of records to tokenize, each containing tokentype and record
   * @param {Object} [options={}] - Optional parameters for token creation
   * @param {string} [options.slidingtime] - Time period for token validity (e.g., '1d', '1h')
   * @param {string} [options.finaltime] - Absolute expiration time for the token
   * @param {boolean} [options.unique] - Whether to create unique tokens for each request
   * @param {Object} [requestMetadata=null] - Optional request metadata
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
  async createTokensBulk(records, options = {}, requestMetadata = null) {
    const data = {records, ...options};
    return this.makeRequest('TokenCreateBulk', data, requestMetadata);
  }

  async getToken(token, requestMetadata = null) {
    return this.makeRequest('TokenGet', { token }, requestMetadata);
  }

  async deleteToken(token, requestMetadata = null) {
    return this.makeRequest('TokenDelete', { token }, requestMetadata);
  }

  async addTokenTags(token, tags, requestMetadata = null) {
    return this.makeRequest('TokenAddTags', { token, tags }, requestMetadata);
  }

  async deleteTokenTags(token, tags, requestMetadata = null) {
    return this.makeRequest('TokenDeleteTags', { token, tags }, requestMetadata);
  }

  async renameTokenTag(token, tag, newtag, requestMetadata = null) {
    return this.makeRequest('TokenRenameTag', { token, tag, newtag }, requestMetadata);
  }

  // Audit Management
  async listUserAuditEvents(mode, identity, offset = 0, limit = 10, requestMetadata = null) {
    const data = { mode, identity, offset, limit }
    return this.makeRequest('AuditListUserEvents', data, requestMetadata);
  }

  async getAuditEvent(auditeventuuid, requestMetadata = null) {
    return this.makeRequest('AuditGetEvent', { auditeventuuid }, requestMetadata);
  }

  // Tenant Management
  /**
   * Creates a new tenant
   * @param {Object} options - Tenant creation options
   * @param {string} options.tenantname - Name of the tenant
   * @param {string} options.tenantorg - Organization name
   * @param {string} options.email - Email address for tenant contact
   * @param {Object} [requestMetadata=null] - Optional request metadata
   * @returns {Promise<Object>} The created tenant information
   * @example
   * // Create a tenant with organization and contact email
   * const tenant = await api.createTenant({
   *   tenantname: 'My Company',
   *   tenantorg: 'My Company', 
   *   email: 'contact@mycompany.com'
   * });
   */
  async createTenant(options, requestMetadata = null) {
    const data = {
      tenantname: options.tenantname,
      tenantorg: options.tenantorg,
      email: options.email
    };
    return this.makeRequest('TenantCreate', data, requestMetadata);
  }

  async getTenant(tenantid, requestMetadata = null) {
    return this.makeRequest('TenantGet', { tenantid }, requestMetadata);
  }

  /**
   * Updates an existing tenant
   * @param {string} tenantid - ID of the tenant to update
   * @param {Object} options - Tenant update options
   * @param {string} options.tenantname - New name of the tenant
   * @param {string} options.tenantorg - New organization name
   * @param {string} options.email - New email address for tenant admin
   * @param {Object} [requestMetadata=null] - Optional request metadata
   * @returns {Promise<Object>} The updated tenant information
   */
  async updateTenant(tenantid, options, requestMetadata = null) {
    const data = { tenantid, ...options };
    return this.makeRequest('TenantUpdate', data, requestMetadata);
  }

  async deleteTenant(tenantid, requestMetadata = null) {
    const data = {tenantid};
    return this.makeRequest('TenantDelete', data, requestMetadata);
  }

  async listTenants(offset = 0, limit = 10, requestMetadata = null) {
    const data = { offset, limit };
    return this.makeRequest('TenantListTenants', data, requestMetadata);
  }

  // Role Management
  async createRole(options, requestMetadata = null) {
    const data = {
      rolename: options.rolename,
      roledesc: options.roledesc,
    };
    return this.makeRequest('RoleCreate', data, requestMetadata);
  }

  async updateRole(roleid, options, requestMetadata = null) {
    const data = {roleid: Number(roleid), ...options};
    return this.makeRequest('RoleUpdate', data, requestMetadata);
  }

  async linkPolicy(roleref, policyref, requestMetadata = null) {
    const data = {};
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
  async createPolicy(options, requestMetadata = null) {
    const data = { 
      policyname: options.policyname,
      policydesc: options.policydesc,
      policy: options.policy
    };
    return this.makeRequest('PolicyCreate', data, requestMetadata);
  }

  async updatePolicy(policyid, options, requestMetadata = null) {
    const data = { policyid: Number(policyid), ...options };
    return this.makeRequest('PolicyUpdate', data, requestMetadata);
  }

  async getPolicy(policyref, requestMetadata = null) {
    const data = {};
    if (Number.isInteger(Number(policyref))) {
      data.policyid = Number(policyref);
    } else {
      data.policyname = policyref;
    }
    return this.makeRequest('PolicyGet', data, requestMetadata);
  }

  async listPolicies(requestMetadata = null) {
    return this.makeRequest('PolicyListAllPolicies', null, requestMetadata);
  }

  // Bulk Operations
  async bulkListUnlock(requestMetadata = null) {
    return this.makeRequest('BulkListUnlock', null, requestMetadata);
  }

  async bulkListUsers(unlockuuid, users, requestMetadata = null) {
    const data = { unlockuuid, users };
    return this.makeRequest('BulkListUsers', data, requestMetadata);
  }

  async bulkListAllUsers(unlockuuid, offset = 0, limit = 10, requestMetadata = null) {
    const data = { unlockuuid, offset, limit };
    return this.makeRequest('BulkListAllUsers', data, requestMetadata);
  }

  async bulkListGroupUsers(unlockuuid, groupref, offset = 0, limit = 10, requestMetadata = null) {
    const data = { unlockuuid, offset, limit };
    if (Number.isInteger(Number(groupref))) {
      data.groupid = Number(groupref);
    } else {
      data.groupname = groupref;
    }
    return this.makeRequest('BulkListGroupUsers', data, requestMetadata);
  }

  async bulkListAllUserRequests(unlockuuid, offset = 0, limit = 10, requestMetadata = null) {
    const data = { unlockuuid, offset, limit };
    return this.makeRequest('BulkListAllUserRequests', data, requestMetadata);
  }

  async bulkListAllAuditEvents(unlockuuid, offset = 0, limit = 10, requestMetadata = null) {
    const data = { unlockuuid, offset, limit };
    return this.makeRequest('BulkListAllAuditEvents', data, requestMetadata);
  }

  /**
   * Lists files carrying a tag, across all users in the tenant
   * @param {string} unlockuuid - UUID from bulk list unlock
   * @param {string} tag - The tag to filter on. A single tag only.
   * @param {number} [offset=0] - Offset for pagination
   * @param {number} [limit=10] - Limit for pagination
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The matching files, each with its owner token
   */
  async bulkListFilesByTag(unlockuuid, tag, offset = 0, limit = 10, requestMetadata = null) {
    const data = { unlockuuid, tag, offset, limit };
    return this.makeRequest('BulkListFilesByTag', data, requestMetadata);
  }

  async bulkListTokens(unlockuuid, tokens, requestMetadata = null) {
    const data = { unlockuuid, tokens };
    return this.makeRequest('BulkListTokens', data, requestMetadata);
  }

  async bulkListTokensByTag(unlockuuid, tag, offset = 0, limit = 10, requestMetadata = null) {
    const data = { unlockuuid, tag, offset, limit };
    return this.makeRequest('BulkListTokensByTag', data, requestMetadata);
  }

  async bulkDeleteTokens(unlockuuid, tokens, requestMetadata = null) {
    const data = { unlockuuid, tokens };
    return this.makeRequest('BulkDeleteTokens', data, requestMetadata);
  }

  // Session Management
  async upsertSession(sessionuuid, sessiondata, options = {}, requestMetadata = null) {
    const data = { sessionuuid, sessiondata, ...options };
    return this.makeRequest('SessionUpsert', data, requestMetadata);
  }

  async deleteSession(sessionuuid, requestMetadata = null) {
    return this.makeRequest('SessionDelete', { sessionuuid }, requestMetadata);
  }

  async listUserSessions(mode, identity, requestMetadata = null) {
    return this.makeRequest('SessionListUserSessions', { mode, identity }, requestMetadata);
  }

  async getSession(sessionuuid, requestMetadata = null) {
    return this.makeRequest('SessionGet', { sessionuuid }, requestMetadata);
  }

  // System Configuration
  async getUIConf() {
    return this.makeRequest('TenantGetUIConf');
  }

  async getUserProfiles(mode, identity, unlockuuid, requestMetadata = null) {
    return this.makeRequest('SystemGetUserProfiles', { mode, identity, unlockuuid }, requestMetadata);
  }

  async searchUserProfiles(identity, unlockuuid, requestMetadata = null) {
    return this.makeRequest('SystemSearchUserProfiles', { identity, unlockuuid }, requestMetadata);
  }

  async deleteUserProfiles(mode, identity, unlockuuid, tenantref = null, requestMetadata = null) {
    const data = { mode, identity, unlockuuid };
    if (tenantref !== null) {
      if (Number.isInteger(Number(tenantref))) {
        data.tenantid = tenantref;
      } else {
        data.tenantname = tenantref;
      }
    }
    return this.makeRequest('SystemDeleteUserProfiles', data, requestMetadata);
  }

  async restoreUserProfile(token, unlockuuid, tenantref, requestMetadata = null) {
    const data = { token, unlockuuid };
    if (Number.isInteger(Number(tenantref))) {
      data.tenantid = tenantref;
    } else {
      data.tenantname = tenantref;
    }
    return this.makeRequest('SystemRestoreUserProfile', data, requestMetadata);
  }

  async getUserHTMLReport(mode, identity, requestMetadata = null) {
    return this.makeRequest('SystemGetUserHTMLReport', { mode, identity }, requestMetadata);
  }

  async getUserReport(mode, identity, requestMetadata = null) {
    return this.makeRequest('SystemGetUserReport', { mode, identity }, requestMetadata);
  }

  /**
   * Gets system statistics
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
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
  async getSystemStats(requestMetadata = null) {
    return this.makeRequest('SystemGetSystemStats', null, requestMetadata);
  }

  /**
   * Generates a wrapping key from three Shamir's Secret Sharing keys
   * @param {string} key1 - First Shamir secret sharing key
   * @param {string} key2 - Second Shamir secret sharing key
   * @param {string} key3 - Third Shamir secret sharing key
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} Generated wrapping key
   *
   * Response format:
   * {
   *   "status": "ok",
   *   "wrappingkey": "generated-wrapping-key-value"
   * }
   */
  async generateWrappingKey(key1, key2, key3, requestMetadata = null) {
    const data = { key1, key2, key3 };
    return this.makeRequest('SystemGenerateWrappingKey', data, requestMetadata);
  }

  /**
   * Sets the system license key
   * @param {string} licensekey - The license key to set for the system
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The license key setting result
   * @example
   * // Set a new license key for the system
   * const result = await api.setLicenseKey('your-license-key-here');
   */
  async setLicenseKey(licensekey, requestMetadata = null) {
    const data = { licensekey };
    return this.makeRequest('SystemSetLicenseKey', data, requestMetadata);
  }

  async parsePrometheusMetrics(metricsText) {
    const lines = metricsText.split('\n');
    const metrics = {};
    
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
  
  async getSystemMetrics(requestMetadata = null) {
    // call /metrics
    const response = await fetch(this.baseURL + '/metrics');
    const metricsText = await response.text();
    return this.parsePrometheusMetrics(metricsText);
  }

  /**
   * Creates a shared record for a user
   * @param {string} mode - User identification mode (e.g., 'email', 'phone', 'token')
   * @param {string} identity - User's identifier corresponding to the mode
   * @param {Object} [options={}] - Optional parameters for shared record creation
   * @param {Array<string>} [options.fields] - A string containing names of fields to share separated by commas
   * @param {string} [options.partner] - It is used as a refference to partner name. It is not enforced.
   * @param {string} [options.appname] - If defined, shows fields from the user app record instead user profile
   * @param {string} [options.finaltime] - Expiration time for the shared record
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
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
  async createSharedRecord(mode, identity, options = {}, requestMetadata = null) {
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
   * @param {Object} [requestMetadata=null] - Additional metadata to include with the request
   * @returns {Promise<Object>} The shared record information
   * @example
   * // Get a shared record by UUID
   * const sharedRecord = await api.getSharedRecord('123e4567-e89b-12d3-a456-426614174000');
   */
  async getSharedRecord(recorduuid, requestMetadata = null) {
    return this.makeRequest('SharedRecordGet', { recorduuid }, requestMetadata);
  }
}

// Export for Node.js and browser environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DatabunkerproAPI;
} else {
  window.DatabunkerproAPI = DatabunkerproAPI;
}
