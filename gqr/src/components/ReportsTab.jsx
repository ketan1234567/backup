import { useState, useEffect } from "react";
import axios from "axios";
import { Download, FileText, CheckCircle, XCircle, Search } from "lucide-react";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";

export default function ReportsTab() {
  const [logs, setLogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // 🔥 Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;


  // fetch(`${API_BASE_URL}/public/verify-qr-scan`, {

  // ✅ FETCH DATA (NEW API)
  const fetchLogs = async () => {
    try {
      const res = await axios.get(
        // "http://192.168.16.253:3232/api/public/verification-logs",
        `${API_BASE_URL}/public/verification-logs`,
      );

      setLogs(res.data?.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // ✅ SAFE SEARCH
  const filteredLogs = logs.filter((log) => {
    const name = log.employee_name || "";
    const empId = log.emp_id || "";
    const status = log.status || "";
    const admin = log.admin_name || "";

    return (
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      empId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      status.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });
  // ✅ PAGINATION LOGIC
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);

  // ✅ EXPORT CSV (EXCEL)
  const handleExport = () => {
    const rows = [
      ["Date", "Time", "Employee", "Employee ID", "Gate", "Status"],
    ];

    filteredLogs.forEach((log) => {
      rows.push([
        new Date(log.entry_time).toLocaleString(),
        log.employee_name,
        log.emp_id,
        log.Entry_gate_no,
        log.status,
      ]);
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = "verification_logs.csv";
    document.body.appendChild(link);
    link.click();
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-muted-foreground font-medium">
        Loading report...
      </div>
    );
  }

  return (
    <div className="p-8 flex flex-col h-full bg-background text-foreground animate-in fade-in">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" /> Verification Logs
          </h2>
          <p className="text-muted-foreground">
            View, search and export verification logs.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* SEARCH */}
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1); // reset page
              }}
              className="pl-9 h-10"
            />
          </div>

          {/* EXPORT */}
          <Button
            onClick={handleExport}
            className="gap-2 bg-secondary text-secondary-foreground"
          >
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="p-4 bg-red-100 text-red-600 rounded mb-4">{error}</div>
      )}

      {/* TABLE */}
      <div className="flex-1 bg-card border rounded-xl overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1">
          <Table>
            <TableHeader className="bg-muted sticky top-0">
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Emp ID</TableHead>
                <TableHead>Admin</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {currentLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10">
                    No data found
                  </TableCell>
                </TableRow>
              ) : (
                currentLogs.map((log, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      {new Date(log.entry_time).toLocaleTimeString()}
                    </TableCell>

                    <TableCell>
                      <div className="font-semibold">{log.employee_name}</div>
                    </TableCell>

                    <TableCell>
                      <div className="text-xs text-primary">{log.emp_id}</div>
                    </TableCell>

                    <TableCell>{log.Entry_gate_no}</TableCell>

                    <TableCell>
                      {log.status === "verified" ? (
                        <span className="text-green-600 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" /> Approved
                        </span>
                      ) : (
                        <span className="text-red-600 flex items-center gap-1">
                          <XCircle className="w-4 h-4" /> Rejected
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* PAGINATION */}
        <div className="flex justify-between items-center p-4 border-t">
          <span className="text-sm">
            Page {currentPage} of {totalPages || 1}
          </span>

          <div className="flex gap-2">
            <Button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              variant="outline"
            >
              Prev
            </Button>

            <Button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              variant="outline"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
