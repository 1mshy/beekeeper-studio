import { NgQueryResult, QueryResult } from "@/lib/db/models";
import { checkConnection, errorMessages, state } from "./handlerState";
import BksConfig from '@/common/bksConfig';
import { UserSetting } from "@/common/appdb/models/user_setting";
import { resolveRowLimit } from "@/common/rowLimit";
import _ from 'lodash';


export interface IQueryHandlers {
  'query/execute': ({ queryId, sId }: { queryId: string, sId: string }) => Promise<QueryResult>,
  'query/cancel': ({ queryId, sId }: { queryId: string, sId: string }) => Promise<void>,
}

export const QueryHandlers: IQueryHandlers = {
  'query/execute': async function({ queryId, sId }: { queryId: string, sId: string }) {
    checkConnection(sId);
    const query = state(sId).queries.get(queryId);
    if (!query) {
      throw new Error(errorMessages.noQuery);
    }

    const result = await query.execute();
    state(sId).queries.delete(queryId);

    // The max rows returned by a query can be overridden per-user via the
    // `queryRowLimit` setting on the Settings page. Falls back to the
    // `ui.queryEditor.maxResults` config value when unset/invalid.
    const queryRowLimit = await UserSetting.get('queryRowLimit');
    const maxResults = resolveRowLimit(queryRowLimit?.stringValue, BksConfig.ui.queryEditor.maxResults);

    return result.map((r: NgQueryResult) => {
      r.totalRowCount = r.rowCount;
      if (r.rowCount > maxResults) {
        r.rows = _.take(r.rows, maxResults);
        r.truncated = true;
        r.rowCount = r.rows.length;
      }
      return r;
    });
  },
  'query/cancel': async function({ queryId, sId }: { queryId: string, sId: string }) {
    checkConnection(sId);
    const query = state(sId).queries.get(queryId);
    if (!query) {
      throw new Error(errorMessages.noQuery);
    }

    await query.cancel();
    state(sId).queries.delete(queryId);
  }
}
