/* Mayura Korean UTF-8 bridge. MIT license, 2026.
 * The unmodified KAWARI engine is loaded from mayura-kawari.dll.
 * CP932 dictionaries represent Unicode with SakuraScript escapes. Decode
 * only after evaluation. Callback names map to stable original identifiers.
 */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <stdlib.h>
#include <string.h>
#include <wchar.h>
#include <stdio.h>
#include <limits.h>
#include "ko-callbacks.h"
#define MAX_MESSAGE (16 * 1024 * 1024)
typedef BOOL (__cdecl *load_fn)(HGLOBAL,int);
typedef BOOL (__cdecl *unload_fn)(void);
typedef HGLOBAL (__cdecl *request_fn)(HGLOBAL,long*);
static HMODULE self_module, original;
static load_fn orig_load;
static unload_fn orig_unload;
static request_fn orig_request;
BOOL WINAPI DllMain(HINSTANCE h,DWORD why,LPVOID p) {
 (void)p;
 if(why==DLL_PROCESS_ATTACH) { self_module=h; DisableThreadLibraryCalls(h); }
 return TRUE;
}
static wchar_t *wide(UINT cp,const char *s,int n) {
 DWORD flags=(cp==CP_UTF8)?MB_ERR_INVALID_CHARS:0;
 int k=MultiByteToWideChar(cp,flags,s,n,NULL,0);
 if(n && !k) return NULL;
 wchar_t *w=(wchar_t*)calloc((size_t)k+1,sizeof(wchar_t));
 if(!w) return NULL;
 if(k && MultiByteToWideChar(cp,flags,s,n,w,k)!=k) { free(w); return NULL; }
 return w;
}
/* Find exact header fields only; user content cannot masquerade as Charset. */
static int header(const wchar_t *s,const wchar_t *name,size_t *start,size_t *length) {
 size_t name_length=wcslen(name);
 const wchar_t *p=wcsstr(s,L"\r\n");
 if(!p) return 0;
 p+=2;
 while(*p && !(p[0]==L'\r' && p[1]==L'\n')) {
  const wchar_t *line_end=wcsstr(p,L"\r\n");
  if(!line_end) line_end=p+wcslen(p);
  const wchar_t *e=line_end;
  if((size_t)(e-p)>name_length && !_wcsnicmp(p,name,name_length) && p[name_length]==L':') {
   const wchar_t *v=p+name_length+1;
   while(v<e && (*v==L' ' || *v==L'\t')) v++;
   while(e>v && (e[-1]==L' ' || e[-1]==L'\t')) e--;
   *start=(size_t)(v-s); *length=(size_t)(e-v); return 1;
  }
  if(!*line_end) break;
  p=line_end+2;
 }
 return 0;
}
static int replace_span(wchar_t **s,size_t start,size_t length,const wchar_t *replacement) {
 size_t old=wcslen(*s), added=wcslen(replacement);
 if(start>old || length>old-start || added>MAX_MESSAGE || old-length+added>MAX_MESSAGE) return 0;
 wchar_t *next=(wchar_t*)malloc((old-length+added+1)*sizeof(wchar_t));
 if(!next) return 0;
 memcpy(next,*s,start*sizeof(wchar_t));
 memcpy(next+start,replacement,added*sizeof(wchar_t));
 memcpy(next+start+added,*s+start+length,(old-start-length+1)*sizeof(wchar_t));
 free(*s); *s=next; return 1;
}
static int fix_charset(wchar_t **s,int incoming) {
 size_t start,length;
 if(header(*s,L"Charset",&start,&length)) return replace_span(s,start,length,incoming?L"Shift_JIS":L"UTF-8");
 wchar_t *p=wcsstr(*s,L"\r\n");
 if(!p) return 0;
 return replace_span(s,(size_t)(p-*s)+2,0,incoming?L"Charset: Shift_JIS\r\n":L"Charset: UTF-8\r\n");
}
static void decode_escapes(wchar_t *s) {
 wchar_t *r=s,*w=s;
 while(*r) {
  if(!wcsncmp(r,L"\\_u[",4)) {
   wchar_t *e;
   unsigned long n=wcstoul(r+4,&e,0);
   /* Never create CR/LF or NUL inside SHIORI header values. */
   if(e>r+4 && *e==L']' && n>=32 && n<=65535) { *w++=(wchar_t)n; r=e+1; continue; }
  }
  *w++=*r++;
 }
 *w=0;
}
static int header_equals(const wchar_t *s,const wchar_t *name,const wchar_t *value) {
 size_t start,length;
 return header(s,name,&start,&length) && length==wcslen(value) && !wcsncmp(s+start,value,length);
}
static int map_callback(wchar_t **s) {
 int recommendation=header_equals(*s,L"Event",L"OnRecommendsiteChoice") || header_equals(*s,L"ID",L"OnRecommendsiteChoice");
 int choice=header_equals(*s,L"Event",L"OnChoiceSelect") || header_equals(*s,L"ID",L"OnChoiceSelect");
 if(!recommendation && !choice) return 1;
 size_t start,length;
 if(!header(*s,L"Reference0",&start,&length) || length>8192) return 1;
 wchar_t *value=(wchar_t*)calloc(length+1,sizeof(wchar_t));
 if(!value) return 0;
 memcpy(value,*s+start,length*sizeof(wchar_t)); decode_escapes(value);
 const wchar_t *name=value;
 if(choice) { if(wcsncmp(value,L"rs.",3)) { free(value); return 1; } name=value+3; }
 int ok=1;
 for(size_t i=0;i<sizeof(callbacks)/sizeof(callbacks[0]);i++) {
  if(!wcscmp(name,callbacks[i].ko)) {
   if(choice) {
    size_t n=wcslen(callbacks[i].ja);
    wchar_t *target=(wchar_t*)malloc((n+4)*sizeof(wchar_t));
    if(!target) { ok=0; break; }
    wcscpy(target,L"rs."); wcscpy(target+3,callbacks[i].ja);
    ok=replace_span(s,start,length,target); free(target);
   } else ok=replace_span(s,start,length,callbacks[i].ja);
   break;
  }
 }
 free(value); return ok;
}
static void reset_engine(void) {
 if(original) FreeLibrary(original);
 original=NULL; orig_load=NULL; orig_unload=NULL; orig_request=NULL;
}
__declspec(dllexport) BOOL __cdecl load(HGLOBAL p,int len) {
 if(original || !p || len<0 || len>MAX_MESSAGE || GlobalSize(p)<(SIZE_T)len) { if(p) GlobalFree(p); return FALSE; }
 wchar_t path[32768]; DWORD n=GetModuleFileNameW(self_module,path,32768);
 if(!n || n>=32768) { GlobalFree(p); return FALSE; }
 wchar_t *tail=wcsrchr(path,L'\\');
 if(!tail || (size_t)(tail-path)+1+wcslen(L"mayura-kawari.dll")>=32768) { GlobalFree(p); return FALSE; }
 wcscpy(tail+1,L"mayura-kawari.dll");
 original=LoadLibraryW(path);
 if(!original) { GlobalFree(p); return FALSE; }
 orig_load=(load_fn)GetProcAddress(original,"load");
 orig_unload=(unload_fn)GetProcAddress(original,"unload");
 orig_request=(request_fn)GetProcAddress(original,"request");
 if(!orig_load || !orig_unload || !orig_request) { GlobalFree(p); reset_engine(); return FALSE; }
 if(!orig_load(p,len)) { reset_engine(); return FALSE; }
 return TRUE;
}
__declspec(dllexport) BOOL __cdecl unload(void) {
 if(!original) return TRUE;
 BOOL ok=orig_unload(); reset_engine(); return ok;
}
static HGLOBAL error_response(long *len) {
 const char *s="SHIORI/2.6 500 Internal Server Error\r\nCharset: UTF-8\r\n\r\n";
 *len=(long)strlen(s);
 HGLOBAL p=GlobalAlloc(GMEM_FIXED,(SIZE_T)*len+1);
 if(p) memcpy(p,s,(SIZE_T)*len+1); else *len=0;
 return p;
}
__declspec(dllexport) HGLOBAL __cdecl request(HGLOBAL input,long *len) {
 if(!len) { if(input) GlobalFree(input); return NULL; }
 if(!original || !input || *len<=0 || *len>MAX_MESSAGE || GlobalSize(input)<(SIZE_T)*len) {
  if(input) GlobalFree(input);
  return error_response(len);
 }
 /* Decode the ASCII-compatible header first to select the actual byte charset. */
 wchar_t *ascii=wide(28591,(const char*)input,*len);
 if(!ascii) { GlobalFree(input); return error_response(len); }
 size_t charset_start=0, charset_length=0;
 UINT cp=header(ascii,L"Charset",&charset_start,&charset_length) && charset_length==5 && !_wcsnicmp(ascii+charset_start,L"UTF-8",5) ? CP_UTF8 : 932;
 free(ascii);
 if(memchr(input,0,(size_t)*len)) { GlobalFree(input); return error_response(len); }
 wchar_t *rw=wide(cp,(const char*)input,*len); GlobalFree(input);
 if(!rw) return error_response(len);
 if(!map_callback(&rw) || !fix_charset(&rw,1)) { free(rw); return error_response(len); }
 size_t cap=(wcslen(rw)+1)*16, used=0;
 char *sj=(char*)malloc(cap);
 if(!sj) { free(rw); return error_response(len); }
 for(const wchar_t *p=rw;*p;p++) {
  char bytes[8]; BOOL fallback=FALSE;
  int n=WideCharToMultiByte(932,WC_NO_BEST_FIT_CHARS,p,1,bytes,8,NULL,&fallback);
  if(n>0 && !fallback && !(*p>=0xAC00 && *p<=0xD7A3) && !(*p>=0x3130 && *p<=0x318F)) {
   memcpy(sj+used,bytes,(size_t)n); used+=(size_t)n;
  } else used+=(size_t)sprintf(sj+used,"\\_u[%u]",(unsigned)*p);
 }
 free(rw);
 if(used>MAX_MESSAGE) { free(sj); return error_response(len); }
 HGLOBAL arg=GlobalAlloc(GMEM_FIXED,used+1);
 if(!arg) { free(sj); return error_response(len); }
 memcpy(arg,sj,used); ((char*)arg)[used]=0; free(sj);
 long outlen=(long)used; HGLOBAL reply=orig_request(arg,&outlen);
 if(!reply || outlen<0 || outlen>MAX_MESSAGE || GlobalSize(reply)<(SIZE_T)outlen) {
  if(reply) GlobalFree(reply);
  return error_response(len);
 }
 wchar_t *res=wide(932,(const char*)reply,outlen); GlobalFree(reply);
 if(!res) return error_response(len);
 decode_escapes(res);
 if(!fix_charset(&res,0)) { free(res); return error_response(len); }
 int out=WideCharToMultiByte(CP_UTF8,WC_ERR_INVALID_CHARS,res,-1,NULL,0,NULL,NULL);
 if(!out) { free(res); return error_response(len); }
 HGLOBAL ret=GlobalAlloc(GMEM_FIXED,(SIZE_T)out);
 if(!ret) { free(res); return error_response(len); }
 if(!WideCharToMultiByte(CP_UTF8,WC_ERR_INVALID_CHARS,res,-1,(char*)ret,out,NULL,NULL)) {
  GlobalFree(ret); free(res); return error_response(len);
 }
 free(res); *len=out-1; return ret;
}
