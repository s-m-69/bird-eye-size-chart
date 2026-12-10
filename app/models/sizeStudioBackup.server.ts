import { query, GUIDANCE_TYPE } from './measurementGuidance.server';
import type { ShopifyAdmin } from './sizeStudioAssignments.server';
export async function createBackup(admin:ShopifyAdmin,shop:string){
 const metaobjects:Record<string,unknown[]>={};
 for(const type of ['size_studio_chart','size_studio_settings',GUIDANCE_TYPE]){
 const def=await query(admin,'query BackupDefinition($type:String!){metaobjectDefinitionByType(type:$type){id}}',{type});const rows:unknown[]=[];metaobjects[type]=rows;if(!def.metaobjectDefinitionByType)continue;
 let after:string|null=null;for(let page=0;;page++){if(page>=100)throw new Error('Backup limit reached; no partial export was produced.');const d=await query(admin,'query BackupMetaobjects($type:String!,$after:String){metaobjects(type:$type,first:100,after:$after){nodes{id handle fields{key value}} pageInfo{hasNextPage endCursor}}}',{type,after});const p=d.metaobjects;rows.push(...p.nodes);if(!p.pageInfo.hasNextPage)break;if(!p.pageInfo.endCursor||p.pageInfo.endCursor===after)throw new Error('Backup pagination did not advance.');after=p.pageInfo.endCursor;}}
 const assignments:unknown[]=[];let after:string|null=null;for(let page=0;;page++){if(page>=1000)throw new Error('Product backup limit reached; no partial export was produced.');const d=await query(admin,'query BackupAssignments($after:String){products(first:100,after:$after){nodes{id handle chart:metafield(namespace:"size_studio",key:"chart_handle"){value}} pageInfo{hasNextPage endCursor}}}',{after});const p=d.products;for(const node of p.nodes)if(node.chart)assignments.push(node);if(!p.pageInfo.hasNextPage)break;if(!p.pageInfo.endCursor||p.pageInfo.endCursor===after)throw new Error('Product backup pagination did not advance.');after=p.pageInfo.endCursor;}
 return {format:'birdeye-size-studio-backup-v1',shop,createdAt:new Date().toISOString(),metaobjects,assignments};
}
